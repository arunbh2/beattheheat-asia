"""Independent arithmetic checks for Common Shade 5.5. Fictional examples only.
Python 3 standard library. Run python check_cases.py to regenerate CSV in cwd.
No input is a market estimate. Five annual periods, year-end cash flows, pre-tax.
"""
import csv
from math import isclose
rows=[]
def npv(c,r=.08):
    return sum(v/(1+r)**t for t,v in enumerate(c))
def check(case,scenario,flow,annual_budget=0,debt=0,rate=.10,term=4):
    assert len(flow)==6
    pv=npv(flow)
    for t,x in enumerate(flow):
        p=debt/term if 0<t<=term else 0
        interest=(debt-(t-1)*p)*rate if p else 0
        service=p+interest
        rows.append([case,scenario,t,x,round(pv,4),annual_budget if t else 0,round(service,4),round(x/service,8) if service else ''])
    print(case,scenario,round(pv,2))
check('market','base',[-1200000]+[-180000]*5,120000)
check('market','paid stewardship',[-1200000]+[-240000]*5,120000)
check('school','base',[-900000]+[30000]*5)
check('school','no bill savings',[-900000]+[-30000]*5)
for u in [.65,.40]:
    net=20000*u*(100-30)-310000
    check('storage',str(u),[-2000000]+[net]*5,debt=1200000)
check('factory','base',[-1200000,240000,240000,120000,240000,240000])
check('factory','no replacement',[-1200000]+[240000]*5)
check('housing','owner',[-1000000]+[-40000]*5)
check('housing','owner with fee',[-1000000]+[20000]*5)
check('warning','public cost',[-500000]+[-200000]*5,160000)
check('warning','higher premium',[-500000]+[-230000]*5,160000)
assert isclose(npv([-100,110],.10),0,abs_tol=1e-10)
assert isclose(npv([-100,230,-132],.10),0,abs_tol=1e-10)
assert isclose(npv([-100,230,-132],.20),0,abs_tol=1e-10)
with open('benchmark.csv','w',newline='') as f:
    w=csv.writer(f)
    w.writerow(['fictional_case','scenario','year','incremental_cash_before_finance_INR','case_NPV_at_8pct_INR_repeated_do_not_sum','operations_budget_separate_INR','debt_service_INR','DSCR_or_blank'])
    w.writerows(rows)
