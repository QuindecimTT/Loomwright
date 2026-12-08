(function(){
class V3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}
 set(x,y,z){this.x=x;this.y=y;this.z=z;return this}copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this}clone(){return new V3(this.x,this.y,this.z)}
 add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this}sub(v){this.x-=v.x;this.y-=v.y;this.z-=v.z;return this}
 subVectors(a,b){this.x=a.x-b.x;this.y=a.y-b.y;this.z=a.z-b.z;return this}
 multiplyScalar(s){this.x*=s;this.y*=s;this.z*=s;return this}addScaledVector(v,s){this.x+=v.x*s;this.y+=v.y*s;this.z+=v.z*s;return this}
 lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.lengthSq())}
 normalize(){const l=this.length()||1;return this.multiplyScalar(1/l)}
 clampLength(a,b){const l=this.length();if(l>b)this.multiplyScalar(b/l);return this}
 lerp(v,t){this.x+=(v.x-this.x)*t;this.y+=(v.y-this.y)*t;this.z+=(v.z-this.z)*t;return this}
 distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z)}
 project(){this.x=this.x/60;this.y=this.y/60;this.z=.5;return this}}
const mat=()=>({color:{set(){}},opacity:1,emissiveIntensity:1,map:null});
class Obj{constructor(){this.position=new V3();this.scale={x:1,setScalar(s){this.x=s}};this.userData={};this.children=[];this.rotation={x:0,y:0,z:0}}add(c){this.children.push(c);return c}}
window.THREE={Vector3:V3,Color:class{constructor(c){this.c=c}},
 WebGLRenderer:class{constructor(){this.domElement=document.createElement('canvas')}setPixelRatio(){}setSize(){}render(){}},
 Scene:class extends Obj{},PerspectiveCamera:class extends Obj{lookAt(){}updateMatrixWorld(){}updateProjectionMatrix(){}},
 Group:class extends Obj{clear(){this.children=[]}},AmbientLight:class extends Obj{},PointLight:class extends Obj{},
 SphereGeometry:class{},Raycaster:class{setFromCamera(){}intersectObjects(){return[]}},CanvasTexture:class{},
 BufferGeometry:class{setAttribute(n,a){this.attributes=this.attributes||{};this.attributes[n]=a}},BufferAttribute:class{constructor(a){this.array=a}},
 Points:class extends Obj{constructor(g,m){super();this.geometry=g;this.material=m}},PointsMaterial:class{constructor(){Object.assign(this,mat())}},
 Mesh:class extends Obj{constructor(g,m){super();this.material=m}},MeshStandardMaterial:class{constructor(){Object.assign(this,mat())}},
 Sprite:class extends Obj{constructor(m){super();this.material=m}},SpriteMaterial:class{constructor(){Object.assign(this,mat())}},
 LineSegments:class extends Obj{constructor(g,m){super();this.geometry=g;this.material=m}},LineBasicMaterial:class{constructor(){Object.assign(this,mat())}},
 AdditiveBlending:1,NormalBlending:0};
})();
