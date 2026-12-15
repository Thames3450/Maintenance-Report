export function bangkokTimestamp(date,time){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date||'')||!/^\d{2}:\d{2}$/.test(time||''))return null;
  const d=new Date(`${date}T${time}:00+07:00`);
  if(!Number.isFinite(+d))return null;
  const local=new Date(+d+7*3600000).toISOString().slice(0,16);
  return local===`${date}T${time}`?d.toISOString():null;
}
export function repairDuration(start,end){
  if(!start||!end)return null;
  const a=Date.parse(start),b=Date.parse(end);
  return Number.isFinite(a)&&Number.isFinite(b)&&b>=a?Math.round((b-a)/60000):null;
}
export function repairInterval(f){
  const started=bangkokTimestamp(f.repair_date,f.start_time);
  const finished=bangkokTimestamp(f.finish_date,f.end_time);
  return {started,finished,minutes:repairDuration(started,finished)};
}
