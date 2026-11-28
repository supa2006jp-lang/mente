const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
export class SculptStrokePath{
 constructor(start,{radius,spacing=.18,stabilize=.2}){if(!Number.isFinite(radius)||radius<.1||radius>1000||!Number.isFinite(spacing)||spacing<.05||spacing>.5||!Number.isFinite(stabilize)||stabilize<0||stabilize>.8)throw Error('ブラシ半径・塗る間隔・手ブレ補正の値を確認してください。');this.last=[...start];this.step=radius*spacing;this.lag=radius*stabilize;this.carry=0;this.radius=radius;}
 move(point){const distanceTo=distance(this.last,point);if(distanceTo>this.radius*3){this.last=[...point];this.carry=0;return [[...point]];}if(distanceTo<=this.lag)return [];const end=this.last.map((v,i)=>v+(point[i]-v)*(distanceTo-this.lag)/distanceTo),length=distance(this.last,end),output=[];let travel=this.step-this.carry;while(travel<=length+1e-9){output.push(this.last.map((v,i)=>v+(end[i]-v)*travel/length));travel+=this.step;}this.carry=(this.carry+length)%this.step;this.last=end;return output;}
}
