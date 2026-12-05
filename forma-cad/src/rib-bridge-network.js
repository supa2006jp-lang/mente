export function bridgeSpanningTree(count,edges,metric='volumeCost',required=[]){
 const parent=Array.from({length:count},(_,i)=>i),root=i=>parent[i]===i?i:parent[i]=root(parent[i]),out=[...required];
 for(const e of required)parent[root(e.to)]=root(e.from);
 for(const e of [...edges].sort((a,b)=>a[metric]-b[metric]||a.length-b.length)){const a=root(e.from),b=root(e.to);if(a===b)continue;parent[b]=a;out.push(e);}
 return parent.every((_,i)=>root(i)===root(0))?out:null;
}
