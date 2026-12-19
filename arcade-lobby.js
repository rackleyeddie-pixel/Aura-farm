// Small deterministic launch scheduler; actual auth/room data is still owned by Supabase.
export function createLaunchController({schedule=setTimeout,cancel=clearTimeout,navigate,delay=1100}){
 let id=null,timer=null,launched=false;
 function clear(){if(timer!==null)cancel(timer);timer=null;id=null;launched=false}
 function sync(room,enabled,href){
  const ready=enabled&&room?.game==='street_ball'&&room.guest_id&&room.host_ready===true&&room.guest_ready===true;
  if(!ready){clear();return}
  if(id===room.id&&(timer!==null||launched))return;
  clear();id=room.id;timer=schedule(()=>{timer=null;launched=true;navigate(href,id)},delay)
 }
 return {sync,clear}
}
