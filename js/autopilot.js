const TRANSACTIONS_KEY="mtracker_transactions",DEBTS_KEY="mtracker_debts",STATS_KEY="mtracker_anonymous_stats",LOAN_REMINDER_KEY="mtracker_loan_reminder",VAULT_KEY="mtracker_vault",VAULT_SETTINGS_KEY="mtracker_vault_settings",DAY_KEY="mtracker_active_day";
const DAY_MS=86400000,BASE_VAULT_DAYS=14,VAULT_UPGRADE_DAYS=7;
function getTransactions(){return JSON.parse(localStorage.getItem(TRANSACTIONS_KEY)||"[]")}
function saveTransactions(t){localStorage.setItem(TRANSACTIONS_KEY,JSON.stringify(t))}
function getLoanReminder(){return JSON.parse(localStorage.getItem(LOAN_REMINDER_KEY)||"null")}
function setLoanReminder(enabled){localStorage.setItem(LOAN_REMINDER_KEY,JSON.stringify({enabled:Boolean(enabled),updatedAt:Date.now()}))}
function hasActiveLoanReminder(){const r=getLoanReminder();return Boolean(r&&r.enabled)}
function kenyaDate(){return new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Nairobi",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())}
function kenyaTime(){return new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Nairobi",hour:"2-digit",minute:"2-digit"}).format(new Date())}
function formatMoney(amount){return "KSh "+Number(amount||0).toLocaleString("en-KE")}
function getVaultSettings(){return JSON.parse(localStorage.getItem(VAULT_SETTINGS_KEY)||"null")||{days:BASE_VAULT_DAYS}}
function saveVaultSettings(s){localStorage.setItem(VAULT_SETTINGS_KEY,JSON.stringify(s))}
function getVault(){return JSON.parse(localStorage.getItem(VAULT_KEY)||"[]")}
function saveVault(v){localStorage.setItem(VAULT_KEY,JSON.stringify(v))}
function purgeExpiredVault(){const cutoff=Date.now()-getVaultSettings().days*DAY_MS;const kept=getVault().filter(t=>(t.vaultedAt||0)>=cutoff);saveVault(kept);return kept}
function moveToVault(items,reason="deleted"){if(!items.length)return;const vault=getVault();items.forEach(t=>vault.push({...t,vaultedAt:Date.now(),vaultReason:reason}));saveVault(vault);purgeExpiredVault()}
function ensureDayRollover(){const today=kenyaDate(),last=localStorage.getItem(DAY_KEY);purgeExpiredVault();if(!last){localStorage.setItem(DAY_KEY,today);return}if(last!==today){const active=getTransactions();if(active.length)moveToVault(active,"midnight");saveTransactions([]);localStorage.setItem(DAY_KEY,today)}}
function addTransaction({type,amount,category,source="manual",note=""}){ensureDayRollover();const t=getTransactions(),balance=getCurrentBalance(),tx={id:crypto.randomUUID?crypto.randomUUID():Date.now().toString(),type,amount:Number(amount),category,source,note,date:kenyaDate(),time:kenyaTime(),timestamp:Date.now(),balanceAfter:type==="in"?balance+amount:balance-amount};t.push(tx);saveTransactions(t);recordAnonymousUsage();return tx}
function deleteTransactionToVault(id){ensureDayRollover();const tx=getTransactions().find(t=>t.id===id);if(!tx)return false;saveTransactions(getTransactions().filter(t=>t.id!==id));moveToVault([tx],"single-delete");return true}
function deleteTodayData(){ensureDayRollover();const today=kenyaDate(),active=getTransactions().filter(t=>t.date===today);if(!active.length)return 0;saveTransactions(getTransactions().filter(t=>t.date!==today));moveToVault(active,"today-delete");return active.length}
function getCurrentBalance(){return getTransactions().reduce((b,t)=>t.type==="in"?b+Number(t.amount):b-Number(t.amount),0)}
function isRevenueTransaction(t){return t.type==="in"&&t.category!=="Loan"}
function getPeriodTotals(days){ensureDayRollover();const cutoff=Date.now()-days*DAY_MS;let income=0,expenses=0;getTransactions().filter(t=>t.timestamp>=cutoff).forEach(t=>isRevenueTransaction(t)?income+=t.amount:t.type==="out"?expenses+=t.amount:0);return{income,expenses,profit:income-expenses}}
function getTodayTotals(){ensureDayRollover();const today=kenyaDate();let income=0,expenses=0;getTransactions().filter(t=>t.date===today).forEach(t=>t.type==="in"?income+=t.amount:expenses+=t.amount);return{income,expenses,remaining:income-expenses}}
function generateSmartTip(){const recent=getTransactions().filter(t=>t.timestamp>=Date.now()-7*DAY_MS&&t.type==="out"),totals={};recent.forEach(t=>totals[t.category]=(totals[t.category]||0)+t.amount);const cats=Object.entries(totals).sort((a,b)=>b[1]-a[1]);if(!cats.length)return"💡 Start by recording the money that comes in.";const [cat,amount]=cats[0];return`💡 You spent ${formatMoney(amount)} on ${cat} this week. If you save that, that's ${formatMoney(amount*52)} in a year.`}
function parseMpesa(text){if(!text)return null;const clean=text.replace(/\n/g," ");const m=clean.match(/(?:Ksh|KES)\s?([\d,]+(?:\.\d{1,2})?)/i);if(!m)return null;const amount=Number(m[1].replace(/,/g,""));const type=/received|credited|you have received|deposit/i.test(clean)?"in":"out";let category=type==="in"?"M-Pesa":"Other";if(/food|restaurant|hotel|eat|meal/i.test(clean))category="Food";else if(/transport|matatu|fare|uber|bolt/i.test(clean))category="Transport";else if(/rent|landlord|house/i.test(clean))category="Rent";else if(/stock|supplier|goods|wholesale/i.test(clean))category="Stock";else if(/loan|debt|repay/i.test(clean))category="Debt";return{type,amount,category,originalText:text}}
function getDebts(){return JSON.parse(localStorage.getItem(DEBTS_KEY)||"[]")}
function saveDebt({person,amount,dueDate}){const debts=getDebts(),debt={id:Date.now(),person,amount:Number(amount),dueDate,createdAt:Date.now(),paid:0};debts.push(debt);localStorage.setItem(DEBTS_KEY,JSON.stringify(debts));return debt}
function calculateDailyPayment(amount,dueDate){const days=Math.max(1,Math.ceil((new Date(dueDate)-new Date())/DAY_MS));return amount/days}
function generateDailyBrief(){let income=0,expenses=0;const yesterday=Date.now()-DAY_MS;getTransactions().filter(t=>t.timestamp>=yesterday).forEach(t=>t.type==="in"?income+=t.amount:expenses+=t.amount);return{income,expenses,debts:getDebts().filter(d=>!d.paid).length}}
function recordAnonymousUsage(){const s=JSON.parse(localStorage.getItem(STATS_KEY)||"{}");s.opens=(s.opens||0)+1;s.transactions=(s.transactions||0)+1;s.lastActive=Date.now();localStorage.setItem(STATS_KEY,JSON.stringify(s))}
