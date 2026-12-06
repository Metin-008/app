export function formatAzerbaijanPhone(value:string){
  let digits=value.replace(/\D/g,'');
  if(digits.startsWith('994'))digits=digits.slice(3);
  else if(digits.startsWith('0'))digits=digits.slice(1);
  digits=digits.slice(0,9);
  const parts=['+994'];
  if(digits.length)parts.push(` ${digits.slice(0,2)}`);
  if(digits.length>2)parts.push(` ${digits.slice(2,5)}`);
  if(digits.length>5)parts.push(` ${digits.slice(5,7)}`);
  if(digits.length>7)parts.push(` ${digits.slice(7,9)}`);
  return parts.join('');
}

export function isCompleteAzerbaijanPhone(value:string){return value.replace(/\D/g,'').length===12}

export function formatBirthDate(value:string){
  const digits=value.replace(/\D/g,'').slice(0,8);
  const rawDay=digits.slice(0,2),rawMonth=digits.slice(2,4),rawYear=digits.slice(4,8);
  const month=rawMonth.length===2?String(Math.min(12,Math.max(1,Number(rawMonth)))).padStart(2,'0'):rawMonth;
  const currentYear=new Date().getFullYear();
  const year=rawYear.length===4?String(Math.min(currentYear,Math.max(1900,Number(rawYear)))):rawYear;
  const calendarYear=year.length===4?Number(year):2024,calendarMonth=month.length===2?Number(month):1;
  const maxDay=month.length===2?new Date(calendarYear,calendarMonth,0).getDate():31;
  const day=rawDay.length===2?String(Math.min(maxDay,Math.max(1,Number(rawDay)))).padStart(2,'0'):rawDay;
  if(digits.length<=2)return day;
  if(digits.length<=4)return `${day}.${month}`;
  return `${day}.${month}.${year}`;
}

export function getBirthDateValidationMessage(value:string){
  if(!value.trim())return 'Doğum tarixini daxil edin.';
  if(value.length<10)return 'Tarixi tam yazın: gün, ay və 4 rəqəmli il.';
  return isCompleteBirthDate(value)?'':'Belə təqvim tarixi mövcud deyil.';
}

export function isCompleteBirthDate(value:string){
  const match=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value);
  if(!match)return false;
  const day=Number(match[1]),month=Number(match[2]),year=Number(match[3]);
  const now=new Date().getFullYear();
  if(year<1900||year>now||month<1||month>12||day<1||day>31)return false;
  const date=new Date(year,month-1,day);
  return date.getFullYear()===year&&date.getMonth()===month-1&&date.getDate()===day;
}

export const ALLOWED_EMAIL_DOMAINS=['gmail.com','icloud.com'] as const;

export function normalizeEmail(value:string){return value.trim().toLowerCase()}

export function isValidEmail(value:string){
  const email=normalizeEmail(value);
  const match=/^([a-z0-9.!#$%&'*+/=?^_`{|}~-]+)@([a-z0-9.-]+)$/.exec(email);
  if(!match||match[1].startsWith('.')||match[1].endsWith('.')||match[1].includes('..'))return false;
  return (ALLOWED_EMAIL_DOMAINS as readonly string[]).includes(match[2]);
}

export function getEmailValidationMessage(value:string){
  if(!normalizeEmail(value))return 'E-poçt ünvanını daxil edin.';
  return isValidEmail(value)?'':'Yalnız düzgün yazılmış @gmail.com və ya @icloud.com ünvanı qəbul olunur.';
}
