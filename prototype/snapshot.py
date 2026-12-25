"""Rebuild Horizon's demo snapshot from the supplied Tally export. Amounts in paise."""
import json
from datetime import datetime, date
from decimal import Decimal
from pathlib import Path
from collections import defaultdict
import xml.etree.ElementTree as ET

base = Path(__file__).resolve().parent
root = ET.parse(base.parent / 'data/shree_ganesh_polymers_tally.xml')
end = date(2026,11,30)

def money(node, key='AMOUNT'):
    return int(Decimal(node.findtext(key, '0')) * 100)

groups = {l.get('NAME'):l.findtext('PARENT') for l in root.iter('LEDGER')}
balances = defaultdict(int)
for l in root.iter('LEDGER'):
    balances[groups[l.get('NAME')]] += money(l,'OPENINGBALANCE')
stock = sum(money(i,'OPENINGVALUE')-money(i,'CLOSINGVALUE') for i in root.iter('STOCKITEM'))
monthly = defaultdict(int)
daily = defaultdict(int)
buyers = {}
invoices = {}
paid = defaultdict(int)
bank = -balances['Bank Accounts']
service = gstPaid = output = credit = 0
for v in sorted(root.iter('VOUCHER'),key=lambda v:v.findtext('DATE')):
    day = datetime.strptime(v.findtext('DATE'),'%Y%m%d').date()
    kind = v.get('VCHTYPE')
    party = v.findtext('PARTYLEDGERNAME')
    check = 0
    for line in v.iter():
        name = line.findtext('LEDGERNAME')
        if not name:
            continue
        group = groups[name]
        amount = money(line)
        check += amount
        if name.startswith('Interest on Term Loan'):
            group = 'Interest'
        balances[group] += amount
        if group in ('Secured Loans','Interest') and kind == 'Payment':
            service -= amount
        if group == 'Bank Accounts':
            daily[day] -= amount
        if group == 'Duties & Taxes':
            if kind == 'Payment': gstPaid -= amount
            if kind == 'Sales': output += amount
            if kind == 'Purchase': credit -= amount
        if group == 'Sales Accounts':
            monthly[day.strftime('%b')] += amount
            buyers.setdefault(party,dict(name=party,sales=0,open=[],weight=0,settled=0,last=''))['sales'] += amount
        if group == 'Sundry Debtors':
            for bill in line.findall('BILLALLOCATIONS.LIST'):
                ref = bill.findtext('NAME')
                if kind == 'Sales':
                    assert ref not in invoices
                    invoices[ref] = (party,day,-money(bill))
                else:
                    owner,start,gross = invoices[ref]
                    assert owner == party
                    paid[ref] += money(bill)
                    assert paid[ref] <= gross
                    b = buyers[party]
                    b['weight'] += (day-start).days * money(bill)
                    b['settled'] += money(bill)
                    b['last'] = day.strftime('%d %b')
    assert abs(check) <= 1  # split GST rounding, in paise


low = bank
for day,change in sorted(daily.items()):
    bank += change
    if bank < low:
        low,lowDate = bank,day.strftime('%d %b')
for ref,(party,day,gross) in invoices.items():
    if gross > paid[ref]:
        buyers[party]['open'].append(dict(ref=ref,amount=gross-paid[ref],age=(end-day).days,day=day.strftime('%d %b')))
for b in buyers.values():
    b['due'] = sum(i['amount'] for i in b['open'])
    b['days'] = round(b.pop('weight') / b.pop('settled'),1)
sales = sum(monthly.values())
ebitda = sales + stock + sum(balances[g] for g in ('Direct Expenses','Indirect Expenses','Purchase Accounts'))
due = sum(b['due'] for b in buyers.values())
assert due == -balances['Sundry Debtors']
assert len(invoices)==264 and sales==6557806250 and bank==669069435
snapshot = dict(company=root.findtext('.//SVCURRENTCOMPANY'),monthly=monthly,sales=sales,ebitda=ebitda,
    buyers=sorted(buyers.values(),key=lambda b:-b['sales']),due=due,bank=bank,low=low,lowDate=lowDate,
    debt=balances['Secured Loans'],service=service,suppliers=balances['Sundry Creditors'],
    output=output,credit=credit,gstPaid=gstPaid)
print({k:v for k,v in snapshot.items() if k!='buyers'})
(base/'app/accounts.json').write_text(json.dumps(snapshot,indent=2)+'\n')

