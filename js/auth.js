const Auth={
 key:'bh_session_v1',
 login(u,p){const user=DB.table('users').find(x=>x.username===u&&x.password===p&&x.active);if(!user)return null;const s={userId:user.id,name:user.name,role:user.role,boarderId:user.boarderId||''};localStorage.setItem(this.key,JSON.stringify(s));return s},
 current(){try{return JSON.parse(localStorage.getItem(this.key)||'null')}catch(e){return null}},
 logout(){localStorage.removeItem(this.key)},
 isOwner(){return this.current()?.role==='Owner / Admin'}
};
