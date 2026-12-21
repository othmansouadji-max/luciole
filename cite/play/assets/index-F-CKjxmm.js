var Sf=s=>{throw TypeError(s)};var Ms=(s,t,e)=>t.has(s)?Sf("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(s):t.set(s,e);function bf(s,t){for(var e=0;e<t.length;e++){const n=t[e];if(typeof n!="string"&&!Array.isArray(n)){for(const i in n)if(i!=="default"&&!(i in s)){const r=Object.getOwnPropertyDescriptor(n,i);r&&Object.defineProperty(s,i,r.get?r:{enumerable:!0,get:()=>n[i]})}}}return Object.freeze(Object.defineProperty(s,Symbol.toStringTag,{value:"Module"}))}(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function e(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=e(i);fetch(i.href,r)}})();class Tf{constructor(){this.encoder=new TextEncoder,this._pieces=[],this._parts=[]}append_buffer(t){this.flush(),this._parts.push(t)}append(t){this._pieces.push(t)}flush(){if(this._pieces.length>0){const t=new Uint8Array(this._pieces);this._parts.push(t),this._pieces=[]}}toArrayBuffer(){const t=[];for(const e of this._parts)t.push(e);return Ef(t).buffer}}function Ef(s){let t=0;for(const i of s)t+=i.byteLength;const e=new Uint8Array(t);let n=0;for(const i of s){const r=new Uint8Array(i.buffer,i.byteOffset,i.byteLength);e.set(r,n),n+=i.byteLength}return e}function Ph(s){return new wf(s).unpack()}function Lh(s){const t=new Cf,e=t.pack(s);return e instanceof Promise?e.then(()=>t.getBuffer()):t.getBuffer()}class wf{constructor(t){this.index=0,this.dataBuffer=t,this.dataView=new Uint8Array(this.dataBuffer),this.length=this.dataBuffer.byteLength}unpack(){const t=this.unpack_uint8();if(t<128)return t;if((t^224)<32)return(t^224)-32;let e;if((e=t^160)<=15)return this.unpack_raw(e);if((e=t^176)<=15)return this.unpack_string(e);if((e=t^144)<=15)return this.unpack_array(e);if((e=t^128)<=15)return this.unpack_map(e);switch(t){case 192:return null;case 193:return;case 194:return!1;case 195:return!0;case 202:return this.unpack_float();case 203:return this.unpack_double();case 204:return this.unpack_uint8();case 205:return this.unpack_uint16();case 206:return this.unpack_uint32();case 207:return this.unpack_uint64();case 208:return this.unpack_int8();case 209:return this.unpack_int16();case 210:return this.unpack_int32();case 211:return this.unpack_int64();case 212:return;case 213:return;case 214:return;case 215:return;case 216:return e=this.unpack_uint16(),this.unpack_string(e);case 217:return e=this.unpack_uint32(),this.unpack_string(e);case 218:return e=this.unpack_uint16(),this.unpack_raw(e);case 219:return e=this.unpack_uint32(),this.unpack_raw(e);case 220:return e=this.unpack_uint16(),this.unpack_array(e);case 221:return e=this.unpack_uint32(),this.unpack_array(e);case 222:return e=this.unpack_uint16(),this.unpack_map(e);case 223:return e=this.unpack_uint32(),this.unpack_map(e)}}unpack_uint8(){const t=this.dataView[this.index]&255;return this.index++,t}unpack_uint16(){const t=this.read(2),e=(t[0]&255)*256+(t[1]&255);return this.index+=2,e}unpack_uint32(){const t=this.read(4),e=((t[0]*256+t[1])*256+t[2])*256+t[3];return this.index+=4,e}unpack_uint64(){const t=this.read(8),e=((((((t[0]*256+t[1])*256+t[2])*256+t[3])*256+t[4])*256+t[5])*256+t[6])*256+t[7];return this.index+=8,e}unpack_int8(){const t=this.unpack_uint8();return t<128?t:t-256}unpack_int16(){const t=this.unpack_uint16();return t<32768?t:t-65536}unpack_int32(){const t=this.unpack_uint32();return t<2**31?t:t-2**32}unpack_int64(){const t=this.unpack_uint64();return t<2**63?t:t-2**64}unpack_raw(t){if(this.length<this.index+t)throw new Error(`BinaryPackFailure: index is out of range ${this.index} ${t} ${this.length}`);const e=this.dataBuffer.slice(this.index,this.index+t);return this.index+=t,e}unpack_string(t){const e=this.read(t);let n=0,i="",r,o;for(;n<t;)r=e[n],r<160?(o=r,n++):(r^192)<32?(o=(r&31)<<6|e[n+1]&63,n+=2):(r^224)<16?(o=(r&15)<<12|(e[n+1]&63)<<6|e[n+2]&63,n+=3):(o=(r&7)<<18|(e[n+1]&63)<<12|(e[n+2]&63)<<6|e[n+3]&63,n+=4),i+=String.fromCodePoint(o);return this.index+=t,i}unpack_array(t){const e=new Array(t);for(let n=0;n<t;n++)e[n]=this.unpack();return e}unpack_map(t){const e={};for(let n=0;n<t;n++){const i=this.unpack();e[i]=this.unpack()}return e}unpack_float(){const t=this.unpack_uint32(),e=t>>31,n=(t>>23&255)-127,i=t&8388607|8388608;return(e===0?1:-1)*i*2**(n-23)}unpack_double(){const t=this.unpack_uint32(),e=this.unpack_uint32(),n=t>>31,i=(t>>20&2047)-1023,o=(t&1048575|1048576)*2**(i-20)+e*2**(i-52);return(n===0?1:-1)*o}read(t){const e=this.index;if(e+t<=this.length)return this.dataView.subarray(e,e+t);throw new Error("BinaryPackFailure: read index out of range")}}class Cf{getBuffer(){return this._bufferBuilder.toArrayBuffer()}pack(t){if(typeof t=="string")this.pack_string(t);else if(typeof t=="number")Math.floor(t)===t?this.pack_integer(t):this.pack_double(t);else if(typeof t=="boolean")t===!0?this._bufferBuilder.append(195):t===!1&&this._bufferBuilder.append(194);else if(t===void 0)this._bufferBuilder.append(192);else if(typeof t=="object")if(t===null)this._bufferBuilder.append(192);else{const e=t.constructor;if(t instanceof Array){const n=this.pack_array(t);if(n instanceof Promise)return n.then(()=>this._bufferBuilder.flush())}else if(t instanceof ArrayBuffer)this.pack_bin(new Uint8Array(t));else if("BYTES_PER_ELEMENT"in t){const n=t;this.pack_bin(new Uint8Array(n.buffer,n.byteOffset,n.byteLength))}else if(t instanceof Date)this.pack_string(t.toString());else{if(t instanceof Blob)return t.arrayBuffer().then(n=>{this.pack_bin(new Uint8Array(n)),this._bufferBuilder.flush()});if(e==Object||e.toString().startsWith("class")){const n=this.pack_object(t);if(n instanceof Promise)return n.then(()=>this._bufferBuilder.flush())}else throw new Error(`Type "${e.toString()}" not yet supported`)}}else throw new Error(`Type "${typeof t}" not yet supported`);this._bufferBuilder.flush()}pack_bin(t){const e=t.length;if(e<=15)this.pack_uint8(160+e);else if(e<=65535)this._bufferBuilder.append(218),this.pack_uint16(e);else if(e<=4294967295)this._bufferBuilder.append(219),this.pack_uint32(e);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(t)}pack_string(t){const e=this._textEncoder.encode(t),n=e.length;if(n<=15)this.pack_uint8(176+n);else if(n<=65535)this._bufferBuilder.append(216),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(217),this.pack_uint32(n);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(e)}pack_array(t){const e=t.length;if(e<=15)this.pack_uint8(144+e);else if(e<=65535)this._bufferBuilder.append(220),this.pack_uint16(e);else if(e<=4294967295)this._bufferBuilder.append(221),this.pack_uint32(e);else throw new Error("Invalid length");const n=i=>{if(i<e){const r=this.pack(t[i]);return r instanceof Promise?r.then(()=>n(i+1)):n(i+1)}};return n(0)}pack_integer(t){if(t>=-32&&t<=127)this._bufferBuilder.append(t&255);else if(t>=0&&t<=255)this._bufferBuilder.append(204),this.pack_uint8(t);else if(t>=-128&&t<=127)this._bufferBuilder.append(208),this.pack_int8(t);else if(t>=0&&t<=65535)this._bufferBuilder.append(205),this.pack_uint16(t);else if(t>=-32768&&t<=32767)this._bufferBuilder.append(209),this.pack_int16(t);else if(t>=0&&t<=4294967295)this._bufferBuilder.append(206),this.pack_uint32(t);else if(t>=-2147483648&&t<=2147483647)this._bufferBuilder.append(210),this.pack_int32(t);else if(t>=-9223372036854776e3&&t<=9223372036854776e3)this._bufferBuilder.append(211),this.pack_int64(t);else if(t>=0&&t<=18446744073709552e3)this._bufferBuilder.append(207),this.pack_uint64(t);else throw new Error("Invalid integer")}pack_double(t){let e=0;t<0&&(e=1,t=-t);const n=Math.floor(Math.log(t)/Math.LN2),i=t/2**n-1,r=Math.floor(i*2**52),o=2**32,a=e<<31|n+1023<<20|r/o&1048575,c=r%o;this._bufferBuilder.append(203),this.pack_int32(a),this.pack_int32(c)}pack_object(t){const e=Object.keys(t),n=e.length;if(n<=15)this.pack_uint8(128+n);else if(n<=65535)this._bufferBuilder.append(222),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(223),this.pack_uint32(n);else throw new Error("Invalid length");const i=r=>{if(r<e.length){const o=e[r];if(t.hasOwnProperty(o)){this.pack(o);const a=this.pack(t[o]);if(a instanceof Promise)return a.then(()=>i(r+1))}return i(r+1)}};return i(0)}pack_uint8(t){this._bufferBuilder.append(t)}pack_uint16(t){this._bufferBuilder.append(t>>8),this._bufferBuilder.append(t&255)}pack_uint32(t){const e=t&4294967295;this._bufferBuilder.append((e&4278190080)>>>24),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255)}pack_uint64(t){const e=t/4294967296,n=t%2**32;this._bufferBuilder.append((e&4278190080)>>>24),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255),this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255)}pack_int8(t){this._bufferBuilder.append(t&255)}pack_int16(t){this._bufferBuilder.append((t&65280)>>8),this._bufferBuilder.append(t&255)}pack_int32(t){this._bufferBuilder.append(t>>>24&255),this._bufferBuilder.append((t&16711680)>>>16),this._bufferBuilder.append((t&65280)>>>8),this._bufferBuilder.append(t&255)}pack_int64(t){const e=Math.floor(t/4294967296),n=t%2**32;this._bufferBuilder.append((e&4278190080)>>>24),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255),this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255)}constructor(){this._bufferBuilder=new Tf,this._textEncoder=new TextEncoder}}let Ih=!0,Dh=!0;function Os(s,t,e){const n=s.match(t);return n&&n.length>=e&&parseFloat(n[e],10)}function Pi(s,t,e){if(!s.RTCPeerConnection)return;if(!Object.getOwnPropertyDescriptor(EventTarget.prototype,"addEventListener").writable){hc("Unable to polyfill events");return}const i=s.RTCPeerConnection.prototype,r=i.addEventListener;i.addEventListener=function(a,c){if(a!==t)return r.apply(this,arguments);const l=h=>{const u=e(h);u&&(c.handleEvent?c.handleEvent(u):c(u))};return this._eventMap=this._eventMap||{},this._eventMap[t]||(this._eventMap[t]=new Map),this._eventMap[t].set(c,l),r.apply(this,[a,l])};const o=i.removeEventListener;i.removeEventListener=function(a,c){if(a!==t||!this._eventMap||!this._eventMap[t])return o.apply(this,arguments);if(!this._eventMap[t].has(c))return o.apply(this,arguments);const l=this._eventMap[t].get(c);return this._eventMap[t].delete(c),this._eventMap[t].size===0&&delete this._eventMap[t],Object.keys(this._eventMap).length===0&&delete this._eventMap,o.apply(this,[a,l])},Object.defineProperty(i,"on"+t,{get(){return this["_on"+t]},set(a){this["_on"+t]&&(this.removeEventListener(t,this["_on"+t]),delete this["_on"+t]),a&&this.addEventListener(t,this["_on"+t]=a)},enumerable:!0,configurable:!0})}function Af(s){return typeof s!="boolean"?new Error("Argument type: "+typeof s+". Please use a boolean."):(Ih=s,s?"adapter.js logging disabled":"adapter.js logging enabled")}function Rf(s){return typeof s!="boolean"?new Error("Argument type: "+typeof s+". Please use a boolean."):(Dh=!s,"adapter.js deprecation warnings "+(s?"disabled":"enabled"))}function hc(){if(typeof window=="object"){if(Ih)return;typeof console<"u"&&typeof console.log=="function"&&console.log.apply(console,arguments)}}function uc(s,t){Dh&&console.warn(s+" is deprecated, please use "+t+" instead.")}function Pf(s){const t={browser:null,version:null};if(typeof s>"u"||!s.navigator||!s.navigator.userAgent)return t.browser="Not a browser.",t;const{navigator:e}=s;if(e.userAgentData&&e.userAgentData.brands){const n=e.userAgentData.brands.find(i=>i.brand==="Chromium");if(n){const i=parseInt(n.version,10);if(i>=90)return{browser:"chrome",version:i}}}if(e.mozGetUserMedia)t.browser="firefox",t.version=parseInt(Os(e.userAgent,/Firefox\/(\d+)\./,1));else if(e.webkitGetUserMedia||s.isSecureContext===!1&&s.webkitRTCPeerConnection)t.browser="chrome",t.version=parseInt(Os(e.userAgent,/Chrom(e|ium)\/(\d+)\./,2))||null;else if(s.RTCPeerConnection&&e.userAgent.match(/AppleWebKit\/(\d+)\./))t.browser="safari",t.version=parseInt(Os(e.userAgent,/AppleWebKit\/(\d+)\./,1)),t.supportsUnifiedPlan=s.RTCRtpTransceiver&&"currentDirection"in s.RTCRtpTransceiver.prototype,t._safariVersion=Os(e.userAgent,/Version\/(\d+(\.?\d+))/,1);else return t.browser="Not a supported browser.",t;return t}function Xc(s){return Object.prototype.toString.call(s)==="[object Object]"}function Uh(s){return Xc(s)?Object.keys(s).reduce(function(t,e){const n=Xc(s[e]),i=n?Uh(s[e]):s[e],r=n&&!Object.keys(i).length;return i===void 0||r?t:Object.assign(t,{[e]:i})},{}):s}function ra(s,t,e){!t||e.has(t.id)||(e.set(t.id,t),Object.keys(t).forEach(n=>{n.endsWith("Id")?ra(s,s.get(t[n]),e):n.endsWith("Ids")&&t[n].forEach(i=>{ra(s,s.get(i),e)})}))}function $c(s,t,e){const n=e?"outbound-rtp":"inbound-rtp",i=new Map;if(t===null)return i;const r=[];return s.forEach(o=>{o.type==="track"&&o.trackIdentifier===t.id&&r.push(o)}),r.forEach(o=>{s.forEach(a=>{a.type===n&&a.trackId===o.id&&ra(s,a,i)})}),i}const qc=hc;function Nh(s,t){if(t.version>=64)return;const e=s&&s.navigator;if(!e.mediaDevices)return;const n=function(a){if(typeof a!="object"||a.mandatory||a.optional)return a;const c={};return Object.keys(a).forEach(l=>{if(l==="require"||l==="advanced"||l==="mediaSource")return;const h=typeof a[l]=="object"?a[l]:{ideal:a[l]};h.exact!==void 0&&typeof h.exact=="number"&&(h.min=h.max=h.exact);const u=function(f,p){return f?f+p.charAt(0).toUpperCase()+p.slice(1):p==="deviceId"?"sourceId":p};if(h.ideal!==void 0){c.optional=c.optional||[];let f={};typeof h.ideal=="number"?(f[u("min",l)]=h.ideal,c.optional.push(f),f={},f[u("max",l)]=h.ideal,c.optional.push(f)):(f[u("",l)]=h.ideal,c.optional.push(f))}h.exact!==void 0&&typeof h.exact!="number"?(c.mandatory=c.mandatory||{},c.mandatory[u("",l)]=h.exact):["min","max"].forEach(f=>{h[f]!==void 0&&(c.mandatory=c.mandatory||{},c.mandatory[u(f,l)]=h[f])})}),a.advanced&&(c.optional=(c.optional||[]).concat(a.advanced)),c},i=function(a,c){if(t.version>=61)return c(a);if(a=JSON.parse(JSON.stringify(a)),a&&typeof a.audio=="object"){const l=function(h,u,f){u in h&&!(f in h)&&(h[f]=h[u],delete h[u])};a=JSON.parse(JSON.stringify(a)),l(a.audio,"autoGainControl","googAutoGainControl"),l(a.audio,"noiseSuppression","googNoiseSuppression"),a.audio=n(a.audio)}if(a&&typeof a.video=="object"){let l=a.video.facingMode;l=l&&(typeof l=="object"?l:{ideal:l});const h=t.version<66;if(l&&(l.exact==="user"||l.exact==="environment"||l.ideal==="user"||l.ideal==="environment")&&!(e.mediaDevices.getSupportedConstraints&&e.mediaDevices.getSupportedConstraints().facingMode&&!h)){delete a.video.facingMode;let u;if(l.exact==="environment"||l.ideal==="environment"?u=["back","rear"]:(l.exact==="user"||l.ideal==="user")&&(u=["front"]),u)return e.mediaDevices.enumerateDevices().then(f=>{f=f.filter(m=>m.kind==="videoinput");let p=f.find(m=>u.some(_=>m.label.toLowerCase().includes(_)));return!p&&f.length&&u.includes("back")&&(p=f[f.length-1]),p&&(a.video.deviceId=l.exact?{exact:p.deviceId}:{ideal:p.deviceId}),a.video=n(a.video),qc("chrome: "+JSON.stringify(a)),c(a)})}a.video=n(a.video)}return qc("chrome: "+JSON.stringify(a)),c(a)},r=function(a){return t.version>=64?a:{name:{PermissionDeniedError:"NotAllowedError",PermissionDismissedError:"NotAllowedError",InvalidStateError:"NotAllowedError",DevicesNotFoundError:"NotFoundError",ConstraintNotSatisfiedError:"OverconstrainedError",TrackStartError:"NotReadableError",MediaDeviceFailedDueToShutdown:"NotAllowedError",MediaDeviceKillSwitchOn:"NotAllowedError",TabCaptureError:"AbortError",ScreenCaptureError:"AbortError",DeviceCaptureError:"AbortError"}[a.name]||a.name,message:a.message,constraint:a.constraint||a.constraintName,toString(){return this.name+(this.message&&": ")+this.message}}},o=function(a,c,l){i(a,h=>{e.webkitGetUserMedia(h,c,u=>{l&&l(r(u))})})};if(e.getUserMedia=o.bind(e),e.mediaDevices.getUserMedia){const a=e.mediaDevices.getUserMedia.bind(e.mediaDevices);e.mediaDevices.getUserMedia=function(c){return i(c,l=>a(l).then(h=>{if(l.audio&&!h.getAudioTracks().length||l.video&&!h.getVideoTracks().length)throw h.getTracks().forEach(u=>{u.stop()}),new DOMException("","NotFoundError");return h},h=>Promise.reject(r(h))))}}}function Oh(s){s.MediaStream=s.MediaStream||s.webkitMediaStream}function Fh(s,t){if(!(t.version>102))if(typeof s=="object"&&s.RTCPeerConnection&&!("ontrack"in s.RTCPeerConnection.prototype)){Object.defineProperty(s.RTCPeerConnection.prototype,"ontrack",{get(){return this._ontrack},set(n){this._ontrack&&this.removeEventListener("track",this._ontrack),this.addEventListener("track",this._ontrack=n)},enumerable:!0,configurable:!0});const e=s.RTCPeerConnection.prototype.setRemoteDescription;s.RTCPeerConnection.prototype.setRemoteDescription=function(){return this._ontrackpoly||(this._ontrackpoly=i=>{i.stream.addEventListener("addtrack",r=>{let o;s.RTCPeerConnection.prototype.getReceivers?o=this.getReceivers().find(c=>c.track&&c.track.id===r.track.id):o={track:r.track};const a=new Event("track");a.track=r.track,a.receiver=o,a.transceiver={receiver:o},a.streams=[i.stream],this.dispatchEvent(a)}),i.stream.getTracks().forEach(r=>{let o;s.RTCPeerConnection.prototype.getReceivers?o=this.getReceivers().find(c=>c.track&&c.track.id===r.id):o={track:r};const a=new Event("track");a.track=r,a.receiver=o,a.transceiver={receiver:o},a.streams=[i.stream],this.dispatchEvent(a)})},this.addEventListener("addstream",this._ontrackpoly)),e.apply(this,arguments)}}else Pi(s,"track",e=>(e.transceiver||Object.defineProperty(e,"transceiver",{value:{receiver:e.receiver}}),e))}function kh(s){if(typeof s=="object"&&s.RTCPeerConnection&&!("getSenders"in s.RTCPeerConnection.prototype)&&"createDTMFSender"in s.RTCPeerConnection.prototype){const t=function(i,r){return{track:r,get dtmf(){return this._dtmf===void 0&&(r.kind==="audio"?this._dtmf=i.createDTMFSender(r):this._dtmf=null),this._dtmf},_pc:i}};if(!s.RTCPeerConnection.prototype.getSenders){s.RTCPeerConnection.prototype.getSenders=function(){return this._senders=this._senders||[],this._senders.slice()};const i=s.RTCPeerConnection.prototype.addTrack;s.RTCPeerConnection.prototype.addTrack=function(a,c){let l=i.apply(this,arguments);return l||(l=t(this,a),this._senders.push(l)),l};const r=s.RTCPeerConnection.prototype.removeTrack;s.RTCPeerConnection.prototype.removeTrack=function(a){r.apply(this,arguments);const c=this._senders.indexOf(a);c!==-1&&this._senders.splice(c,1)}}const e=s.RTCPeerConnection.prototype.addStream;s.RTCPeerConnection.prototype.addStream=function(r){this._senders=this._senders||[],e.apply(this,[r]),r.getTracks().forEach(o=>{this._senders.push(t(this,o))})};const n=s.RTCPeerConnection.prototype.removeStream;s.RTCPeerConnection.prototype.removeStream=function(r){this._senders=this._senders||[],n.apply(this,[r]),r.getTracks().forEach(o=>{const a=this._senders.find(c=>c.track===o);a&&this._senders.splice(this._senders.indexOf(a),1)})}}else if(typeof s=="object"&&s.RTCPeerConnection&&"getSenders"in s.RTCPeerConnection.prototype&&"createDTMFSender"in s.RTCPeerConnection.prototype&&s.RTCRtpSender&&!("dtmf"in s.RTCRtpSender.prototype)){const t=s.RTCPeerConnection.prototype.getSenders;s.RTCPeerConnection.prototype.getSenders=function(){const n=t.apply(this,[]);return n.forEach(i=>i._pc=this),n},Object.defineProperty(s.RTCRtpSender.prototype,"dtmf",{get(){return this._dtmf===void 0&&(this.track.kind==="audio"?this._dtmf=this._pc.createDTMFSender(this.track):this._dtmf=null),this._dtmf}})}}function zh(s,t){if(t.version>=67||!(typeof s=="object"&&s.RTCPeerConnection&&s.RTCRtpSender&&s.RTCRtpReceiver))return;if(!("getStats"in s.RTCRtpSender.prototype)){const n=s.RTCPeerConnection.prototype.getSenders;n&&(s.RTCPeerConnection.prototype.getSenders=function(){const o=n.apply(this,[]);return o.forEach(a=>a._pc=this),o});const i=s.RTCPeerConnection.prototype.addTrack;i&&(s.RTCPeerConnection.prototype.addTrack=function(){const o=i.apply(this,arguments);return o._pc=this,o}),s.RTCRtpSender.prototype.getStats=function(){const o=this;return this._pc.getStats().then(a=>$c(a,o.track,!0))}}if(!("getStats"in s.RTCRtpReceiver.prototype)){const n=s.RTCPeerConnection.prototype.getReceivers;n&&(s.RTCPeerConnection.prototype.getReceivers=function(){const r=n.apply(this,[]);return r.forEach(o=>o._pc=this),r}),Pi(s,"track",i=>(i.receiver._pc=i.srcElement,i)),s.RTCRtpReceiver.prototype.getStats=function(){const r=this;return this._pc.getStats().then(o=>$c(o,r.track,!1))}}if(!("getStats"in s.RTCRtpSender.prototype&&"getStats"in s.RTCRtpReceiver.prototype))return;const e=s.RTCPeerConnection.prototype.getStats;s.RTCPeerConnection.prototype.getStats=function(){if(arguments.length>0&&arguments[0]instanceof s.MediaStreamTrack){const i=arguments[0];let r,o,a;return this.getSenders().forEach(c=>{c.track===i&&(r?a=!0:r=c)}),this.getReceivers().forEach(c=>(c.track===i&&(o?a=!0:o=c),c.track===i)),a||r&&o?Promise.reject(new DOMException("There are more than one sender or receiver for the track.","InvalidAccessError")):r?r.getStats():o?o.getStats():Promise.reject(new DOMException("There is no sender or receiver for the track.","InvalidAccessError"))}return e.apply(this,arguments)}}function Bh(s){s.RTCPeerConnection.prototype.getLocalStreams=function(){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},Object.keys(this._shimmedLocalStreams).map(o=>this._shimmedLocalStreams[o][0])};const t=s.RTCPeerConnection.prototype.addTrack;s.RTCPeerConnection.prototype.addTrack=function(o,a){if(!a)return t.apply(this,arguments);this._shimmedLocalStreams=this._shimmedLocalStreams||{};const c=t.apply(this,arguments);return this._shimmedLocalStreams[a.id]?this._shimmedLocalStreams[a.id].indexOf(c)===-1&&this._shimmedLocalStreams[a.id].push(c):this._shimmedLocalStreams[a.id]=[a,c],c};const e=s.RTCPeerConnection.prototype.addStream;s.RTCPeerConnection.prototype.addStream=function(o){this._shimmedLocalStreams=this._shimmedLocalStreams||{},o.getTracks().forEach(l=>{if(this.getSenders().find(u=>u.track===l))throw new DOMException("Track already exists.","InvalidAccessError")});const a=this.getSenders();e.apply(this,arguments);const c=this.getSenders().filter(l=>a.indexOf(l)===-1);this._shimmedLocalStreams[o.id]=[o].concat(c)};const n=s.RTCPeerConnection.prototype.removeStream;s.RTCPeerConnection.prototype.removeStream=function(o){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},delete this._shimmedLocalStreams[o.id],n.apply(this,arguments)};const i=s.RTCPeerConnection.prototype.removeTrack;s.RTCPeerConnection.prototype.removeTrack=function(o){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},o&&Object.keys(this._shimmedLocalStreams).forEach(a=>{const c=this._shimmedLocalStreams[a].indexOf(o);c!==-1&&this._shimmedLocalStreams[a].splice(c,1),this._shimmedLocalStreams[a].length===1&&delete this._shimmedLocalStreams[a]}),i.apply(this,arguments)}}function Vh(s,t){if(!s.RTCPeerConnection)return;if(s.RTCPeerConnection.prototype.addTrack&&t.version>=65)return Bh(s);const e=s.RTCPeerConnection.prototype.getLocalStreams;s.RTCPeerConnection.prototype.getLocalStreams=function(){const h=e.apply(this);return this._reverseStreams=this._reverseStreams||{},h.map(u=>this._reverseStreams[u.id])};const n=s.RTCPeerConnection.prototype.addStream;s.RTCPeerConnection.prototype.addStream=function(h){if(this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},h.getTracks().forEach(u=>{if(this.getSenders().find(p=>p.track===u))throw new DOMException("Track already exists.","InvalidAccessError")}),!this._reverseStreams[h.id]){const u=new s.MediaStream(h.getTracks());this._streams[h.id]=u,this._reverseStreams[u.id]=h,h=u}n.apply(this,[h])};const i=s.RTCPeerConnection.prototype.removeStream;s.RTCPeerConnection.prototype.removeStream=function(h){this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},i.apply(this,[this._streams[h.id]||h]),delete this._reverseStreams[this._streams[h.id]?this._streams[h.id].id:h.id],delete this._streams[h.id]},s.RTCPeerConnection.prototype.addTrack=function(h,u){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");const f=[].slice.call(arguments,1);if(f.length!==1||!f[0].getTracks().find(_=>_===h))throw new DOMException("The adapter.js addTrack polyfill only supports a single  stream which is associated with the specified track.","NotSupportedError");if(this.getSenders().find(_=>_.track===h))throw new DOMException("Track already exists.","InvalidAccessError");this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{};const m=this._streams[u.id];if(m)m.addTrack(h),Promise.resolve().then(()=>{this.dispatchEvent(new Event("negotiationneeded"))});else{const _=new s.MediaStream([h]);this._streams[u.id]=_,this._reverseStreams[_.id]=u,this.addStream(_)}return this.getSenders().find(_=>_.track===h)};function r(l,h){let u=h.sdp;return Object.keys(l._reverseStreams||[]).forEach(f=>{const p=l._reverseStreams[f],m=l._streams[p.id];u=u.replace(new RegExp(m.id,"g"),p.id)}),new RTCSessionDescription({type:h.type,sdp:u})}function o(l,h){let u=h.sdp;return Object.keys(l._reverseStreams||[]).forEach(f=>{const p=l._reverseStreams[f],m=l._streams[p.id];u=u.replace(new RegExp(p.id,"g"),m.id)}),new RTCSessionDescription({type:h.type,sdp:u})}["createOffer","createAnswer"].forEach(function(l){const h=s.RTCPeerConnection.prototype[l],u={[l](){const f=arguments;return arguments.length&&typeof arguments[0]=="function"?h.apply(this,[m=>{const _=r(this,m);f[0].apply(null,[_])},m=>{f[1]&&f[1].apply(null,m)},arguments[2]]):h.apply(this,arguments).then(m=>r(this,m))}};s.RTCPeerConnection.prototype[l]=u[l]});const a=s.RTCPeerConnection.prototype.setLocalDescription;s.RTCPeerConnection.prototype.setLocalDescription=function(){return!arguments.length||!arguments[0].type?a.apply(this,arguments):(arguments[0]=o(this,arguments[0]),a.apply(this,arguments))};const c=Object.getOwnPropertyDescriptor(s.RTCPeerConnection.prototype,"localDescription");Object.defineProperty(s.RTCPeerConnection.prototype,"localDescription",{get(){const l=c.get.apply(this);return l.type===""?l:r(this,l)}}),s.RTCPeerConnection.prototype.removeTrack=function(h){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");if(!h._pc)throw new DOMException("Argument 1 of RTCPeerConnection.removeTrack does not implement interface RTCRtpSender.","TypeError");if(!(h._pc===this))throw new DOMException("Sender was not created by this connection.","InvalidAccessError");this._streams=this._streams||{};let f;Object.keys(this._streams).forEach(p=>{this._streams[p].getTracks().find(_=>h.track===_)&&(f=this._streams[p])}),f&&(f.getTracks().length===1?this.removeStream(this._reverseStreams[f.id]):f.removeTrack(h.track),this.dispatchEvent(new Event("negotiationneeded")))}}function oa(s,t){!s.RTCPeerConnection&&s.webkitRTCPeerConnection&&(s.RTCPeerConnection=s.webkitRTCPeerConnection),s.RTCPeerConnection&&t.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(e){const n=s.RTCPeerConnection.prototype[e],i={[e](){return arguments[0]=new(e==="addIceCandidate"?s.RTCIceCandidate:s.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}};s.RTCPeerConnection.prototype[e]=i[e]})}function Hh(s,t){t.version>102||Pi(s,"negotiationneeded",e=>{const n=e.target;if(!((t.version<72||n.getConfiguration&&n.getConfiguration().sdpSemantics==="plan-b")&&n.signalingState!=="stable"))return e})}const Yc=Object.freeze(Object.defineProperty({__proto__:null,fixNegotiationNeeded:Hh,shimAddTrackRemoveTrack:Vh,shimAddTrackRemoveTrackWithNative:Bh,shimGetSendersWithDtmf:kh,shimGetUserMedia:Nh,shimMediaStream:Oh,shimOnTrack:Fh,shimPeerConnection:oa,shimSenderReceiverGetStats:zh},Symbol.toStringTag,{value:"Module"}));function Gh(s,t){const e=s&&s.navigator;if(!e.mediaDevices)return;const n=s&&s.MediaStreamTrack;if(e.getUserMedia=function(i,r,o){uc("navigator.getUserMedia","navigator.mediaDevices.getUserMedia"),e.mediaDevices.getUserMedia(i).then(r,o)},!(t.version>55&&"autoGainControl"in e.mediaDevices.getSupportedConstraints())){const i=function(o,a,c){a in o&&!(c in o)&&(o[c]=o[a],delete o[a])},r=e.mediaDevices.getUserMedia.bind(e.mediaDevices);if(e.mediaDevices.getUserMedia=function(o){return typeof o=="object"&&typeof o.audio=="object"&&(o=JSON.parse(JSON.stringify(o)),i(o.audio,"autoGainControl","mozAutoGainControl"),i(o.audio,"noiseSuppression","mozNoiseSuppression")),r(o)},n&&n.prototype.getSettings){const o=n.prototype.getSettings;n.prototype.getSettings=function(){const a=o.apply(this,arguments);return i(a,"mozAutoGainControl","autoGainControl"),i(a,"mozNoiseSuppression","noiseSuppression"),a}}if(n&&n.prototype.applyConstraints){const o=n.prototype.applyConstraints;n.prototype.applyConstraints=function(a){return this.kind==="audio"&&typeof a=="object"&&(a=JSON.parse(JSON.stringify(a)),i(a,"autoGainControl","mozAutoGainControl"),i(a,"noiseSuppression","mozNoiseSuppression")),o.apply(this,[a])}}}}function Lf(s,t){s.navigator.mediaDevices&&(s.navigator.mediaDevices&&"getDisplayMedia"in s.navigator.mediaDevices||(s.navigator.mediaDevices.getDisplayMedia=function(n){if(!(n&&n.video)){const i=new DOMException("getDisplayMedia without video constraints is undefined");return i.name="NotFoundError",i.code=8,Promise.reject(i)}return n.video===!0?n.video={mediaSource:t}:n.video.mediaSource=t,s.navigator.mediaDevices.getUserMedia(n)}))}function Wh(s){typeof s=="object"&&s.RTCTrackEvent&&"receiver"in s.RTCTrackEvent.prototype&&!("transceiver"in s.RTCTrackEvent.prototype)&&Object.defineProperty(s.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function aa(s,t){typeof s!="object"||!(s.RTCPeerConnection||s.mozRTCPeerConnection)||(!s.RTCPeerConnection&&s.mozRTCPeerConnection&&(s.RTCPeerConnection=s.mozRTCPeerConnection),t.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(e){const n=s.RTCPeerConnection.prototype[e],i={[e](){return arguments[0]=new(e==="addIceCandidate"?s.RTCIceCandidate:s.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}};s.RTCPeerConnection.prototype[e]=i[e]}))}function Xh(s,t){if(typeof s!="object"||!(s.RTCPeerConnection||s.mozRTCPeerConnection)||t.version>=151)return;const e={inboundrtp:"inbound-rtp",outboundrtp:"outbound-rtp",candidatepair:"candidate-pair",localcandidate:"local-candidate",remotecandidate:"remote-candidate"},n=s.RTCPeerConnection.prototype.getStats;s.RTCPeerConnection.prototype.getStats=function(){const[r,o,a]=arguments;return this.signalingState==="closed"?Promise.resolve(new Map):n.apply(this,[r||null]).then(c=>{if(t.version<53&&!o)try{c.forEach(l=>{l.type=e[l.type]||l.type})}catch(l){if(l.name!=="TypeError")throw l;c.forEach((h,u)=>{c.set(u,Object.assign({},h,{type:e[h.type]||h.type}))})}return c}).then(o,a)}}function $h(s){if(!(typeof s=="object"&&s.RTCPeerConnection&&s.RTCRtpSender)||s.RTCRtpSender&&"getStats"in s.RTCRtpSender.prototype)return;const t=s.RTCPeerConnection.prototype.getSenders;t&&(s.RTCPeerConnection.prototype.getSenders=function(){const i=t.apply(this,[]);return i.forEach(r=>r._pc=this),i});const e=s.RTCPeerConnection.prototype.addTrack;e&&(s.RTCPeerConnection.prototype.addTrack=function(){const i=e.apply(this,arguments);return i._pc=this,i}),s.RTCRtpSender.prototype.getStats=function(){return this.track?this._pc.getStats(this.track):Promise.resolve(new Map)}}function qh(s){if(!(typeof s=="object"&&s.RTCPeerConnection&&s.RTCRtpSender)||s.RTCRtpSender&&"getStats"in s.RTCRtpReceiver.prototype)return;const t=s.RTCPeerConnection.prototype.getReceivers;t&&(s.RTCPeerConnection.prototype.getReceivers=function(){const n=t.apply(this,[]);return n.forEach(i=>i._pc=this),n}),Pi(s,"track",e=>(e.receiver._pc=e.srcElement,e)),s.RTCRtpReceiver.prototype.getStats=function(){return this._pc.getStats(this.track)}}function Yh(s){!s.RTCPeerConnection||"removeStream"in s.RTCPeerConnection.prototype||(s.RTCPeerConnection.prototype.removeStream=function(e){uc("removeStream","removeTrack"),this.getSenders().forEach(n=>{n.track&&e.getTracks().includes(n.track)&&this.removeTrack(n)})})}function jh(s){s.DataChannel&&!s.RTCDataChannel&&(s.RTCDataChannel=s.DataChannel)}function Kh(s,t){if(!(typeof s=="object"&&s.RTCPeerConnection)||t.version>=110)return;const e=s.RTCPeerConnection.prototype.addTransceiver;e&&(s.RTCPeerConnection.prototype.addTransceiver=function(){this.setParametersPromises=[];let i=arguments[1]&&arguments[1].sendEncodings;i===void 0&&(i=[]),i=[...i];const r=i.length>0;r&&i.forEach(a=>{if("rid"in a&&!/^[a-z0-9]{0,16}$/i.test(a.rid))throw new TypeError("Invalid RID value provided.");if("scaleResolutionDownBy"in a&&!(parseFloat(a.scaleResolutionDownBy)>=1))throw new RangeError("scale_resolution_down_by must be >= 1.0");if("maxFramerate"in a&&!(parseFloat(a.maxFramerate)>=0))throw new RangeError("max_framerate must be >= 0.0")});const o=e.apply(this,arguments);if(r){const{sender:a}=o,c=a.getParameters();(!("encodings"in c)||c.encodings.length===1&&Object.keys(c.encodings[0]).length===0)&&(c.encodings=i,a.sendEncodings=i,this.setParametersPromises.push(a.setParameters(c).then(()=>{delete a.sendEncodings}).catch(()=>{delete a.sendEncodings})))}return o})}function Jh(s,t){if(!(typeof s=="object"&&s.RTCRtpSender)||t.version>=110)return;const e=s.RTCRtpSender.prototype.getParameters;e&&(s.RTCRtpSender.prototype.getParameters=function(){const i=e.apply(this,arguments);return"encodings"in i||(i.encodings=[].concat(this.sendEncodings||[{}])),i})}function Zh(s,t){if(!(typeof s=="object"&&s.RTCPeerConnection)||t.version>=110)return;const e=s.RTCPeerConnection.prototype.createOffer;s.RTCPeerConnection.prototype.createOffer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>e.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):e.apply(this,arguments)}}function Qh(s,t){if(!(typeof s=="object"&&s.RTCPeerConnection)||t.version>=110)return;const e=s.RTCPeerConnection.prototype.createAnswer;s.RTCPeerConnection.prototype.createAnswer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>e.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):e.apply(this,arguments)}}const jc=Object.freeze(Object.defineProperty({__proto__:null,shimAddTransceiver:Kh,shimCreateAnswer:Qh,shimCreateOffer:Zh,shimGetDisplayMedia:Lf,shimGetParameters:Jh,shimGetStats:Xh,shimGetUserMedia:Gh,shimOnTrack:Wh,shimPeerConnection:aa,shimRTCDataChannel:jh,shimReceiverGetStats:qh,shimRemoveStream:Yh,shimSenderGetStats:$h},Symbol.toStringTag,{value:"Module"}));function tu(s){if(!(typeof s!="object"||!s.RTCPeerConnection)){if("getLocalStreams"in s.RTCPeerConnection.prototype||(s.RTCPeerConnection.prototype.getLocalStreams=function(){return this._localStreams||(this._localStreams=[]),this._localStreams}),!("addStream"in s.RTCPeerConnection.prototype)){const t=s.RTCPeerConnection.prototype.addTrack;s.RTCPeerConnection.prototype.addStream=function(n){this._localStreams||(this._localStreams=[]),this._localStreams.includes(n)||this._localStreams.push(n),n.getAudioTracks().forEach(i=>t.call(this,i,n)),n.getVideoTracks().forEach(i=>t.call(this,i,n))},s.RTCPeerConnection.prototype.addTrack=function(n,...i){return i&&i.forEach(r=>{this._localStreams?this._localStreams.includes(r)||this._localStreams.push(r):this._localStreams=[r]}),t.apply(this,arguments)}}"removeStream"in s.RTCPeerConnection.prototype||(s.RTCPeerConnection.prototype.removeStream=function(e){this._localStreams||(this._localStreams=[]);const n=this._localStreams.indexOf(e);if(n===-1)return;this._localStreams.splice(n,1);const i=e.getTracks();this.getSenders().forEach(r=>{i.includes(r.track)&&this.removeTrack(r)})})}}function eu(s){if(!(typeof s!="object"||!s.RTCPeerConnection)&&("getRemoteStreams"in s.RTCPeerConnection.prototype||(s.RTCPeerConnection.prototype.getRemoteStreams=function(){return this._remoteStreams?this._remoteStreams:[]}),!("onaddstream"in s.RTCPeerConnection.prototype))){Object.defineProperty(s.RTCPeerConnection.prototype,"onaddstream",{get(){return this._onaddstream},set(e){this._onaddstream&&(this.removeEventListener("addstream",this._onaddstream),this.removeEventListener("track",this._onaddstreampoly)),this.addEventListener("addstream",this._onaddstream=e),this.addEventListener("track",this._onaddstreampoly=n=>{n.streams.forEach(i=>{if(this._remoteStreams||(this._remoteStreams=[]),this._remoteStreams.includes(i))return;this._remoteStreams.push(i);const r=new Event("addstream");r.stream=i,this.dispatchEvent(r)})})}});const t=s.RTCPeerConnection.prototype.setRemoteDescription;s.RTCPeerConnection.prototype.setRemoteDescription=function(){const n=this;return this._onaddstreampoly||this.addEventListener("track",this._onaddstreampoly=function(i){i.streams.forEach(r=>{if(n._remoteStreams||(n._remoteStreams=[]),n._remoteStreams.indexOf(r)>=0)return;n._remoteStreams.push(r);const o=new Event("addstream");o.stream=r,n.dispatchEvent(o)})}),t.apply(n,arguments)}}}function nu(s){if(typeof s!="object"||!s.RTCPeerConnection)return;const t=s.RTCPeerConnection.prototype,e=t.createOffer,n=t.createAnswer,i=t.setLocalDescription,r=t.setRemoteDescription,o=t.addIceCandidate;t.createOffer=function(l,h){const u=arguments.length>=2?arguments[2]:arguments[0],f=e.apply(this,[u]);return h?(f.then(l,h),Promise.resolve()):f},t.createAnswer=function(l,h){const u=arguments.length>=2?arguments[2]:arguments[0],f=n.apply(this,[u]);return h?(f.then(l,h),Promise.resolve()):f};let a=function(c,l,h){const u=i.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u};t.setLocalDescription=a,a=function(c,l,h){const u=r.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u},t.setRemoteDescription=a,a=function(c,l,h){const u=o.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u},t.addIceCandidate=a}function iu(s){const t=s&&s.navigator;if(t.mediaDevices&&t.mediaDevices.getUserMedia){const e=t.mediaDevices,n=e.getUserMedia.bind(e);t.mediaDevices.getUserMedia=i=>n(su(i))}!t.getUserMedia&&t.mediaDevices&&t.mediaDevices.getUserMedia&&(t.getUserMedia=(function(n,i,r){t.mediaDevices.getUserMedia(n).then(i,r)}).bind(t))}function su(s){return s&&s.video!==void 0?Object.assign({},s,{video:Uh(s.video)}):s}function ru(s){if(!s.RTCPeerConnection)return;const t=s.RTCPeerConnection;s.RTCPeerConnection=function(n,i){if(n&&n.iceServers){const r=[];for(let o=0;o<n.iceServers.length;o++){let a=n.iceServers[o];a.urls===void 0&&a.url?(uc("RTCIceServer.url","RTCIceServer.urls"),a=JSON.parse(JSON.stringify(a)),a.urls=a.url,delete a.url,r.push(a)):r.push(n.iceServers[o])}n.iceServers=r}return new t(n,i)},s.RTCPeerConnection.prototype=t.prototype,"generateCertificate"in t&&Object.defineProperty(s.RTCPeerConnection,"generateCertificate",{get(){return t.generateCertificate}})}function ou(s){typeof s=="object"&&s.RTCTrackEvent&&"receiver"in s.RTCTrackEvent.prototype&&!("transceiver"in s.RTCTrackEvent.prototype)&&Object.defineProperty(s.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function au(s){const t=s.RTCPeerConnection.prototype.createOffer;s.RTCPeerConnection.prototype.createOffer=function(n){if(n){typeof n.offerToReceiveAudio<"u"&&(n.offerToReceiveAudio=!!n.offerToReceiveAudio);const i=this.getTransceivers().find(o=>o.receiver.track.kind==="audio");n.offerToReceiveAudio===!1&&i?i.direction==="sendrecv"?i.setDirection?i.setDirection("sendonly"):i.direction="sendonly":i.direction==="recvonly"&&(i.setDirection?i.setDirection("inactive"):i.direction="inactive"):n.offerToReceiveAudio===!0&&!i&&this.addTransceiver("audio",{direction:"recvonly"}),typeof n.offerToReceiveVideo<"u"&&(n.offerToReceiveVideo=!!n.offerToReceiveVideo);const r=this.getTransceivers().find(o=>o.receiver.track.kind==="video");n.offerToReceiveVideo===!1&&r?r.direction==="sendrecv"?r.setDirection?r.setDirection("sendonly"):r.direction="sendonly":r.direction==="recvonly"&&(r.setDirection?r.setDirection("inactive"):r.direction="inactive"):n.offerToReceiveVideo===!0&&!r&&this.addTransceiver("video",{direction:"recvonly"})}return t.apply(this,arguments)}}function cu(s){typeof s!="object"||s.AudioContext||(s.AudioContext=s.webkitAudioContext)}const Kc=Object.freeze(Object.defineProperty({__proto__:null,shimAudioContext:cu,shimCallbacksAPI:nu,shimConstraints:su,shimCreateOfferLegacy:au,shimGetUserMedia:iu,shimLocalStreamsAPI:tu,shimRTCIceServerUrls:ru,shimRemoteStreamsAPI:eu,shimTrackEventTransceiver:ou},Symbol.toStringTag,{value:"Module"}));function If(s){return s&&s.__esModule&&Object.prototype.hasOwnProperty.call(s,"default")?s.default:s}var go={exports:{}},Jc;function Df(){return Jc||(Jc=1,(function(s){const t={};t.generateIdentifier=function(){return Math.random().toString(36).substring(2,12)},t.localCName=t.generateIdentifier(),t.splitLines=function(e){return e.trim().split(`
`).map(n=>n.trim())},t.splitSections=function(e){return e.split(`
m=`).map((i,r)=>(r>0?"m="+i:i).trim()+`\r
`)},t.getDescription=function(e){const n=t.splitSections(e);return n&&n[0]},t.getMediaSections=function(e){const n=t.splitSections(e);return n.shift(),n},t.matchPrefix=function(e,n){return t.splitLines(e).filter(i=>i.indexOf(n)===0)},t.parseCandidate=function(e){let n;e.indexOf("a=candidate:")===0?n=e.substring(12).split(" "):n=e.substring(10).split(" ");const i={foundation:n[0],component:{1:"rtp",2:"rtcp"}[n[1]]||n[1],protocol:n[2].toLowerCase(),priority:parseInt(n[3],10),ip:n[4],address:n[4],port:parseInt(n[5],10),type:n[7]};for(let r=8;r<n.length;r+=2)switch(n[r]){case"raddr":i.relatedAddress=n[r+1];break;case"rport":i.relatedPort=parseInt(n[r+1],10);break;case"tcptype":i.tcpType=n[r+1];break;case"ufrag":i.ufrag=n[r+1],i.usernameFragment=n[r+1];break;default:i[n[r]]===void 0&&(i[n[r]]=n[r+1]);break}return i},t.writeCandidate=function(e){const n=[];n.push(e.foundation);const i=e.component;i==="rtp"?n.push(1):i==="rtcp"?n.push(2):n.push(i),n.push(e.protocol.toUpperCase()),n.push(e.priority),n.push(e.address||e.ip),n.push(e.port);const r=e.type;return n.push("typ"),n.push(r),r!=="host"&&e.relatedAddress&&e.relatedPort!==void 0&&(n.push("raddr"),n.push(e.relatedAddress),n.push("rport"),n.push(e.relatedPort)),e.tcpType&&e.protocol.toLowerCase()==="tcp"&&(n.push("tcptype"),n.push(e.tcpType)),(e.usernameFragment||e.ufrag)&&(n.push("ufrag"),n.push(e.usernameFragment||e.ufrag)),"candidate:"+n.join(" ")},t.parseIceOptions=function(e){return e.substring(14).split(" ")},t.parseRtpMap=function(e){let n=e.substring(9).split(" ");const i={payloadType:parseInt(n.shift(),10)};return n=n[0].split("/"),i.name=n[0],i.clockRate=parseInt(n[1],10),i.channels=n.length===3?parseInt(n[2],10):1,i.numChannels=i.channels,i},t.writeRtpMap=function(e){let n=e.payloadType;e.preferredPayloadType!==void 0&&(n=e.preferredPayloadType);const i=e.channels||e.numChannels||1;return"a=rtpmap:"+n+" "+e.name+"/"+e.clockRate+(i!==1?"/"+i:"")+`\r
`},t.parseExtmap=function(e){const n=e.substring(9).split(" ");return{id:parseInt(n[0],10),direction:n[0].indexOf("/")>0?n[0].split("/")[1]:"sendrecv",uri:n[1],attributes:n.slice(2).join(" ")}},t.writeExtmap=function(e){return"a=extmap:"+(e.id||e.preferredId)+(e.direction&&e.direction!=="sendrecv"?"/"+e.direction:"")+" "+e.uri+(e.attributes?" "+e.attributes:"")+`\r
`},t.parseFmtp=function(e){const n={},i=e.substring(e.indexOf(" ")+1).split(";");for(let r=0;r<i.length;r++){const[o,...a]=i[r].trim().split("=");n[o.trim()]=a.length?a.join("="):void 0}return n},t.writeFmtp=function(e){let n="",i=e.payloadType;if(e.preferredPayloadType!==void 0&&(i=e.preferredPayloadType),e.parameters&&Object.keys(e.parameters).length){const r=[];Object.keys(e.parameters).forEach(o=>{e.parameters[o]!==void 0?r.push(o+"="+e.parameters[o]):r.push(o)}),n+="a=fmtp:"+i+" "+r.join(";")+`\r
`}return n},t.parseRtcpFb=function(e){const n=e.substring(e.indexOf(" ")+1).split(" ");return{type:n.shift(),parameter:n.join(" ")}},t.writeRtcpFb=function(e){let n="",i=e.payloadType;return e.preferredPayloadType!==void 0&&(i=e.preferredPayloadType),e.rtcpFeedback&&e.rtcpFeedback.length&&e.rtcpFeedback.forEach(r=>{n+="a=rtcp-fb:"+i+" "+r.type+(r.parameter&&r.parameter.length?" "+r.parameter:"")+`\r
`}),n},t.parseSsrcMedia=function(e){const n=e.indexOf(" "),i={ssrc:parseInt(e.substring(7,n),10)},r=e.indexOf(":",n);return r>-1?(i.attribute=e.substring(n+1,r),i.value=e.substring(r+1)):i.attribute=e.substring(n+1),i},t.parseSsrcGroup=function(e){const n=e.substring(13).split(" ");return{semantics:n.shift(),ssrcs:n.map(i=>parseInt(i,10))}},t.getMid=function(e){const n=t.matchPrefix(e,"a=mid:")[0];if(n)return n.substring(6)},t.parseFingerprint=function(e){const n=e.substring(14).split(" ");return{algorithm:n[0].toLowerCase(),value:n[1].toUpperCase()}},t.getDtlsParameters=function(e,n){return{role:"auto",fingerprints:t.matchPrefix(e+n,"a=fingerprint:").map(t.parseFingerprint)}},t.writeDtlsParameters=function(e,n){let i="a=setup:"+n+`\r
`;return e.fingerprints.forEach(r=>{i+="a=fingerprint:"+r.algorithm+" "+r.value+`\r
`}),i},t.parseCryptoLine=function(e){const n=e.substring(9).split(" ");return{tag:parseInt(n[0],10),cryptoSuite:n[1],keyParams:n[2],sessionParams:n.slice(3)}},t.writeCryptoLine=function(e){return"a=crypto:"+e.tag+" "+e.cryptoSuite+" "+(typeof e.keyParams=="object"?t.writeCryptoKeyParams(e.keyParams):e.keyParams)+(e.sessionParams?" "+e.sessionParams.join(" "):"")+`\r
`},t.parseCryptoKeyParams=function(e){if(e.indexOf("inline:")!==0)return null;const n=e.substring(7).split("|");return{keyMethod:"inline",keySalt:n[0],lifeTime:n[1],mkiValue:n[2]?n[2].split(":")[0]:void 0,mkiLength:n[2]?n[2].split(":")[1]:void 0}},t.writeCryptoKeyParams=function(e){return e.keyMethod+":"+e.keySalt+(e.lifeTime?"|"+e.lifeTime:"")+(e.mkiValue&&e.mkiLength?"|"+e.mkiValue+":"+e.mkiLength:"")},t.getCryptoParameters=function(e,n){return t.matchPrefix(e+n,"a=crypto:").map(t.parseCryptoLine)},t.getIceParameters=function(e,n){const i=t.matchPrefix(e+n,"a=ice-ufrag:")[0],r=t.matchPrefix(e+n,"a=ice-pwd:")[0];return i&&r?{usernameFragment:i.substring(12),password:r.substring(10)}:null},t.writeIceParameters=function(e){let n="a=ice-ufrag:"+e.usernameFragment+`\r
a=ice-pwd:`+e.password+`\r
`;return e.iceLite&&(n+=`a=ice-lite\r
`),n},t.parseRtpParameters=function(e){const n={codecs:[],headerExtensions:[],fecMechanisms:[],rtcp:[]},r=t.splitLines(e)[0].split(" ");n.profile=r[2];for(let a=3;a<r.length;a++){const c=r[a],l=t.matchPrefix(e,"a=rtpmap:"+c+" ")[0];if(l){const h=t.parseRtpMap(l),u=t.matchPrefix(e,"a=fmtp:"+c+" ");switch(h.parameters=u.length?t.parseFmtp(u[0]):{},h.rtcpFeedback=t.matchPrefix(e,"a=rtcp-fb:"+c+" ").map(t.parseRtcpFb),n.codecs.push(h),h.name.toUpperCase()){case"RED":case"ULPFEC":n.fecMechanisms.push(h.name.toUpperCase());break}}}t.matchPrefix(e,"a=extmap:").forEach(a=>{n.headerExtensions.push(t.parseExtmap(a))});const o=t.matchPrefix(e,"a=rtcp-fb:* ").map(t.parseRtcpFb);return n.codecs.forEach(a=>{o.forEach(c=>{a.rtcpFeedback.find(h=>h.type===c.type&&h.parameter===c.parameter)||a.rtcpFeedback.push(c)})}),n},t.writeRtpDescription=function(e,n){let i="";i+="m="+e+" ",i+=n.codecs.length>0?"9":"0",i+=" "+(n.profile||"UDP/TLS/RTP/SAVPF")+" ",i+=n.codecs.map(o=>o.preferredPayloadType!==void 0?o.preferredPayloadType:o.payloadType).join(" ")+`\r
`,i+=`c=IN IP4 0.0.0.0\r
`,i+=`a=rtcp:9 IN IP4 0.0.0.0\r
`,n.codecs.forEach(o=>{i+=t.writeRtpMap(o),i+=t.writeFmtp(o),i+=t.writeRtcpFb(o)});let r=0;return n.codecs.forEach(o=>{o.maxptime>r&&(r=o.maxptime)}),r>0&&(i+="a=maxptime:"+r+`\r
`),n.headerExtensions&&n.headerExtensions.forEach(o=>{i+=t.writeExtmap(o)}),i},t.parseRtpEncodingParameters=function(e){const n=[],i=t.parseRtpParameters(e),r=i.fecMechanisms.indexOf("RED")!==-1,o=i.fecMechanisms.indexOf("ULPFEC")!==-1,a=t.matchPrefix(e,"a=ssrc:").map(f=>t.parseSsrcMedia(f)).filter(f=>f.attribute==="cname"),c=a.length>0&&a[0].ssrc;let l;const h=t.matchPrefix(e,"a=ssrc-group:FID").map(f=>f.substring(17).split(" ").map(m=>parseInt(m,10)));h.length>0&&h[0].length>1&&h[0][0]===c&&(l=h[0][1]),i.codecs.forEach(f=>{if(f.name.toUpperCase()==="RTX"&&f.parameters.apt){let p={ssrc:c,codecPayloadType:parseInt(f.parameters.apt,10)};c&&l&&(p.rtx={ssrc:l}),n.push(p),r&&(p=JSON.parse(JSON.stringify(p)),p.fec={ssrc:c,mechanism:o?"red+ulpfec":"red"},n.push(p))}}),n.length===0&&c&&n.push({ssrc:c});let u=t.matchPrefix(e,"b=");return u.length&&(u[0].indexOf("b=TIAS:")===0?u=parseInt(u[0].substring(7),10):u[0].indexOf("b=AS:")===0?u=parseInt(u[0].substring(5),10)*1e3*.95-2e3*8:u=void 0,n.forEach(f=>{f.maxBitrate=u})),n},t.parseRtcpParameters=function(e){const n={},i=t.matchPrefix(e,"a=ssrc:").map(a=>t.parseSsrcMedia(a)).filter(a=>a.attribute==="cname")[0];i&&(n.cname=i.value,n.ssrc=i.ssrc);const r=t.matchPrefix(e,"a=rtcp-rsize");n.reducedSize=r.length>0,n.compound=r.length===0;const o=t.matchPrefix(e,"a=rtcp-mux");return n.mux=o.length>0,n},t.writeRtcpParameters=function(e){let n="";return e.reducedSize&&(n+=`a=rtcp-rsize\r
`),e.mux&&(n+=`a=rtcp-mux\r
`),e.ssrc!==void 0&&e.cname&&(n+="a=ssrc:"+e.ssrc+" cname:"+e.cname+`\r
`),n},t.parseMsid=function(e){let n;const i=t.matchPrefix(e,"a=msid:");if(i.length===1)return n=i[0].substring(7).split(" "),{stream:n[0],track:n[1]};const r=t.matchPrefix(e,"a=ssrc:").map(o=>t.parseSsrcMedia(o)).filter(o=>o.attribute==="msid");if(r.length>0)return n=r[0].value.split(" "),{stream:n[0],track:n[1]}},t.parseSctpDescription=function(e){const n=t.parseMLine(e),i=t.matchPrefix(e,"a=max-message-size:");let r;i.length>0&&(r=parseInt(i[0].substring(19),10)),isNaN(r)&&(r=65536);const o=t.matchPrefix(e,"a=sctp-port:");if(o.length>0)return{port:parseInt(o[0].substring(12),10),protocol:n.fmt,maxMessageSize:r};const a=t.matchPrefix(e,"a=sctpmap:");if(a.length>0){const c=a[0].substring(10).split(" ");return{port:parseInt(c[0],10),protocol:c[1],maxMessageSize:r}}},t.writeSctpDescription=function(e,n){let i=[];return e.protocol!=="DTLS/SCTP"?i=["m="+e.kind+" 9 "+e.protocol+" "+n.protocol+`\r
`,`c=IN IP4 0.0.0.0\r
`,"a=sctp-port:"+n.port+`\r
`]:i=["m="+e.kind+" 9 "+e.protocol+" "+n.port+`\r
`,`c=IN IP4 0.0.0.0\r
`,"a=sctpmap:"+n.port+" "+n.protocol+` 65535\r
`],n.maxMessageSize!==void 0&&i.push("a=max-message-size:"+n.maxMessageSize+`\r
`),i.join("")},t.generateSessionId=function(){return Math.random().toString().substr(2,22)},t.writeSessionBoilerplate=function(e,n,i){let r;const o=n!==void 0?n:2;return e?r=e:r=t.generateSessionId(),`v=0\r
o=`+(i||"thisisadapterortc")+" "+r+" "+o+` IN IP4 127.0.0.1\r
s=-\r
t=0 0\r
`},t.getDirection=function(e,n){const i=t.splitLines(e);for(let r=0;r<i.length;r++)switch(i[r]){case"a=sendrecv":case"a=sendonly":case"a=recvonly":case"a=inactive":return i[r].substring(2)}return n?t.getDirection(n):"sendrecv"},t.getKind=function(e){return t.splitLines(e)[0].split(" ")[0].substring(2)},t.isRejected=function(e){return e.split(" ",2)[1]==="0"},t.parseMLine=function(e){const i=t.splitLines(e)[0].substring(2).split(" ");return{kind:i[0],port:parseInt(i[1],10),protocol:i[2],fmt:i.slice(3).join(" ")}},t.parseOLine=function(e){const i=t.matchPrefix(e,"o=")[0].substring(2).split(" ");return{username:i[0],sessionId:i[1],sessionVersion:parseInt(i[2],10),netType:i[3],addressType:i[4],address:i[5]}},t.isValidSDP=function(e){if(typeof e!="string"||e.length===0)return!1;const n=t.splitLines(e);for(let i=0;i<n.length;i++)if(n[i].length<2||n[i].charAt(1)!=="=")return!1;return!0},s.exports=t})(go)),go.exports}var lu=Df();const is=If(lu),Uf=bf({__proto__:null,default:is},[lu]);function Ur(s){if(!s.RTCIceCandidate||s.RTCIceCandidate&&"foundation"in s.RTCIceCandidate.prototype)return;const t=s.RTCIceCandidate;s.RTCIceCandidate=function(n){if(typeof n=="object"&&n.candidate&&n.candidate.indexOf("a=")===0&&(n=JSON.parse(JSON.stringify(n)),n.candidate=n.candidate.substring(2)),n.candidate&&n.candidate.length){const i=new t(n),r=is.parseCandidate(n.candidate);for(const o in r)o in i||Object.defineProperty(i,o,{value:r[o]});return i.toJSON=function(){return{candidate:i.candidate,sdpMid:i.sdpMid,sdpMLineIndex:i.sdpMLineIndex,usernameFragment:i.usernameFragment}},i}return new t(n)},s.RTCIceCandidate.prototype=t.prototype,Pi(s,"icecandidate",e=>(e.candidate&&Object.defineProperty(e,"candidate",{value:new s.RTCIceCandidate(e.candidate),writable:"false"}),e))}function ca(s){!s.RTCIceCandidate||s.RTCIceCandidate&&"relayProtocol"in s.RTCIceCandidate.prototype||Pi(s,"icecandidate",t=>{if(t.candidate){const e=is.parseCandidate(t.candidate.candidate);e.type==="relay"&&(t.candidate.relayProtocol={0:"tls",1:"tcp",2:"udp"}[e.priority>>24])}return t})}function Nr(s,t){if(!s.RTCPeerConnection||t.browser==="chrome"&&t.version>102||t.browser==="firefox"&&t.version>=113)return;"sctp"in s.RTCPeerConnection.prototype||Object.defineProperty(s.RTCPeerConnection.prototype,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp}});const e=function(a){if(!a||!a.sdp)return!1;const c=is.splitSections(a.sdp);return c.shift(),c.some(l=>{const h=is.parseMLine(l);return h&&h.kind==="application"&&h.protocol.indexOf("SCTP")!==-1})},n=function(a){const c=a.sdp.match(/mozilla...THIS_IS_SDPARTA-(\d+)/);if(c===null||c.length<2)return-1;const l=parseInt(c[1],10);return l!==l?-1:l},i=function(a){let c=65536;return t.browser==="firefox"&&(t.version<57?a===-1?c=16384:c=2147483637:t.version<60?c=t.version===57?65535:65536:c=2147483637),c},r=function(a,c){let l=65536;t.browser==="firefox"&&t.version===57&&(l=65535);const h=is.matchPrefix(a.sdp,"a=max-message-size:");return h.length>0?l=parseInt(h[0].substring(19),10):t.browser==="firefox"&&c!==-1&&(l=2147483637),l},o=s.RTCPeerConnection.prototype.setRemoteDescription;s.RTCPeerConnection.prototype.setRemoteDescription=function(){if(this._sctp=null,t.browser==="chrome"&&t.version>=76){const{sdpSemantics:c}=this.getConfiguration();c==="plan-b"&&Object.defineProperty(this,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp},enumerable:!0,configurable:!0})}if(e(arguments[0])){const c=n(arguments[0]),l=i(c),h=r(arguments[0],c);let u;l===0&&h===0?u=Number.POSITIVE_INFINITY:l===0||h===0?u=Math.max(l,h):u=Math.min(l,h);const f={};Object.defineProperty(f,"maxMessageSize",{get(){return u}}),this._sctp=f}return o.apply(this,arguments)}}function Or(s,t){if(!(s.RTCPeerConnection&&"createDataChannel"in s.RTCPeerConnection.prototype)||t.browser==="chrome"&&t.version>=149||t.browser==="firefox"&&t.version>60)return;function e(i,r){const o=i.send;i.send=function(){const c=arguments[0],l=c.length||c.size||c.byteLength;if(i.readyState==="open"&&r.sctp&&l>r.sctp.maxMessageSize)throw new TypeError("Message too large (can send a maximum of "+r.sctp.maxMessageSize+" bytes)");return o.apply(i,arguments)}}const n=s.RTCPeerConnection.prototype.createDataChannel;s.RTCPeerConnection.prototype.createDataChannel=function(){const r=n.apply(this,arguments);return e(r,this),r},Pi(s,"datachannel",i=>(e(i.channel,i.target),i))}function la(s){if(!s.RTCPeerConnection||"connectionState"in s.RTCPeerConnection.prototype)return;const t=s.RTCPeerConnection.prototype;Object.defineProperty(t,"connectionState",{get(){return{completed:"connected",checking:"connecting"}[this.iceConnectionState]||this.iceConnectionState},enumerable:!0,configurable:!0}),Object.defineProperty(t,"onconnectionstatechange",{get(){return this._onconnectionstatechange||null},set(e){this._onconnectionstatechange&&(this.removeEventListener("connectionstatechange",this._onconnectionstatechange),delete this._onconnectionstatechange),e&&this.addEventListener("connectionstatechange",this._onconnectionstatechange=e)},enumerable:!0,configurable:!0}),["setLocalDescription","setRemoteDescription"].forEach(e=>{const n=t[e];t[e]=function(){return this._connectionstatechangepoly||(this._connectionstatechangepoly=i=>{const r=i.target;if(r._lastConnectionState!==r.connectionState){r._lastConnectionState=r.connectionState;const o=new Event("connectionstatechange",i);r.dispatchEvent(o)}return i},this.addEventListener("iceconnectionstatechange",this._connectionstatechangepoly)),n.apply(this,arguments)}})}function ha(s,t){if(!s.RTCPeerConnection||t.browser==="chrome"&&t.version>=71||t.browser==="safari"&&t._safariVersion>=13.1)return;const e=s.RTCPeerConnection.prototype.setRemoteDescription;s.RTCPeerConnection.prototype.setRemoteDescription=function(i){if(i&&i.sdp&&i.sdp.indexOf(`
a=extmap-allow-mixed`)!==-1){const r=i.sdp.split(`
`).filter(o=>o.trim()!=="a=extmap-allow-mixed").join(`
`);s.RTCSessionDescription&&i instanceof s.RTCSessionDescription?arguments[0]=new s.RTCSessionDescription({type:i.type,sdp:r}):i.sdp=r}return e.apply(this,arguments)}}function Fr(s,t){if(!(s.RTCPeerConnection&&s.RTCPeerConnection.prototype))return;const e=s.RTCPeerConnection.prototype.addIceCandidate;!e||e.length===0||(s.RTCPeerConnection.prototype.addIceCandidate=function(){return arguments[0]?(t.browser==="chrome"&&t.version<78||t.browser==="firefox"&&t.version<68||t.browser==="safari")&&arguments[0]&&arguments[0].candidate===""?Promise.resolve():e.apply(this,arguments):(arguments[1]&&arguments[1].apply(null),Promise.resolve())})}function kr(s,t){if(!(s.RTCPeerConnection&&s.RTCPeerConnection.prototype))return;const e=s.RTCPeerConnection.prototype.setLocalDescription;!e||e.length===0||(s.RTCPeerConnection.prototype.setLocalDescription=function(){let i=arguments[0]||{};if(typeof i!="object"||i.type&&i.sdp)return e.apply(this,arguments);if(i={type:i.type,sdp:i.sdp},!i.type)switch(this.signalingState){case"stable":case"have-local-offer":case"have-remote-pranswer":i.type="offer";break;default:i.type="answer";break}return i.sdp||i.type!=="offer"&&i.type!=="answer"?e.apply(this,[i]):(i.type==="offer"?this.createOffer:this.createAnswer).apply(this).then(o=>e.apply(this,[o]))})}const Nf=Object.freeze(Object.defineProperty({__proto__:null,removeExtmapAllowMixed:ha,shimAddIceCandidateNullOrEmpty:Fr,shimConnectionState:la,shimMaxMessageSize:Nr,shimParameterlessSetLocalDescription:kr,shimRTCIceCandidate:Ur,shimRTCIceCandidateRelayProtocol:ca,shimSendThrowTypeError:Or},Symbol.toStringTag,{value:"Module"}));function Of({window:s}={},t={shimChrome:!0,shimFirefox:!0,shimSafari:!0}){const e=hc,n=Pf(s),i={browserDetails:n,commonShim:Nf,extractVersion:Os,disableLog:Af,disableWarnings:Rf,sdp:Uf};switch(n.browser){case"chrome":if(!Yc||!oa||!t.shimChrome)return e("Chrome shim is not included in this adapter release."),i;if(n.version===null)return e("Chrome shim can not determine version, not shimming."),i;e("adapter.js shimming chrome."),i.browserShim=Yc,Fr(s,n),kr(s),Nh(s,n),Oh(s),oa(s,n),Fh(s,n),Vh(s,n),kh(s),zh(s,n),Hh(s,n),Ur(s),ca(s),la(s),Nr(s,n),Or(s,n),ha(s,n);break;case"firefox":if(!jc||!aa||!t.shimFirefox)return e("Firefox shim is not included in this adapter release."),i;e("adapter.js shimming firefox."),i.browserShim=jc,Fr(s,n),kr(s),Gh(s,n),aa(s,n),Xh(s,n),Wh(s),Yh(s),$h(s),qh(s),jh(s),Kh(s,n),Jh(s,n),Zh(s,n),Qh(s,n),Ur(s),la(s),Nr(s,n),Or(s,n);break;case"safari":if(!Kc||!t.shimSafari)return e("Safari shim is not included in this adapter release."),i;e("adapter.js shimming safari."),i.browserShim=Kc,Fr(s,n),kr(s),ru(s),au(s),nu(s),tu(s),eu(s),ou(s),iu(s),cu(s),Ur(s),ca(s),Nr(s,n),Or(s,n),ha(s,n);break;default:e("Unsupported browser!");break}return i}const Zc=Of({window:typeof window>"u"?void 0:window});function Li(s,t,e,n){Object.defineProperty(s,t,{get:e,set:n,enumerable:!0,configurable:!0})}class hu{constructor(){this.chunkedMTU=16300,this._dataCount=1,this.chunk=t=>{const e=[],n=t.byteLength,i=Math.ceil(n/this.chunkedMTU);let r=0,o=0;for(;o<n;){const a=Math.min(n,o+this.chunkedMTU),c=t.slice(o,a),l={__peerData:this._dataCount,n:r,data:c,total:i};e.push(l),o=a,r++}return this._dataCount++,e}}}function Ff(s){let t=0;for(const i of s)t+=i.byteLength;const e=new Uint8Array(t);let n=0;for(const i of s)e.set(i,n),n+=i.byteLength;return e}const _o=Zc.default||Zc,Ss=new class{isWebRTCSupported(){return typeof RTCPeerConnection<"u"}isBrowserSupported(){const s=this.getBrowser(),t=this.getVersion();return this.supportedBrowsers.includes(s)?s==="chrome"?t>=this.minChromeVersion:s==="firefox"?t>=this.minFirefoxVersion:s==="safari"?!this.isIOS&&t>=this.minSafariVersion:!1:!1}getBrowser(){return _o.browserDetails.browser}getVersion(){return _o.browserDetails.version||0}isUnifiedPlanSupported(){const s=this.getBrowser(),t=_o.browserDetails.version||0;if(s==="chrome"&&t<this.minChromeVersion)return!1;if(s==="firefox"&&t>=this.minFirefoxVersion)return!0;if(!window.RTCRtpTransceiver||!("currentDirection"in RTCRtpTransceiver.prototype))return!1;let e,n=!1;try{e=new RTCPeerConnection,e.addTransceiver("audio"),n=!0}catch{}finally{e&&e.close()}return n}toString(){return`Supports:
    browser:${this.getBrowser()}
    version:${this.getVersion()}
    isIOS:${this.isIOS}
    isWebRTCSupported:${this.isWebRTCSupported()}
    isBrowserSupported:${this.isBrowserSupported()}
    isUnifiedPlanSupported:${this.isUnifiedPlanSupported()}`}constructor(){this.isIOS=typeof navigator<"u"?["iPad","iPhone","iPod"].includes(navigator.platform):!1,this.supportedBrowsers=["firefox","chrome","safari"],this.minFirefoxVersion=59,this.minChromeVersion=72,this.minSafariVersion=605}},kf=s=>!s||/^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/.test(s),uu=()=>Math.random().toString(36).slice(2),Qc={iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:["turn:eu-0.turn.peerjs.com:3478","turn:us-0.turn.peerjs.com:3478"],username:"peerjs",credential:"peerjsp"}],sdpSemantics:"unified-plan"};class zf extends hu{noop(){}blobToArrayBuffer(t,e){const n=new FileReader;return n.onload=function(i){i.target&&e(i.target.result)},n.readAsArrayBuffer(t),n}binaryStringToArrayBuffer(t){const e=new Uint8Array(t.length);for(let n=0;n<t.length;n++)e[n]=t.charCodeAt(n)&255;return e.buffer}isSecure(){return location.protocol==="https:"}constructor(...t){super(...t),this.CLOUD_HOST="0.peerjs.com",this.CLOUD_PORT=443,this.chunkedBrowsers={Chrome:1,chrome:1},this.defaultConfig=Qc,this.browser=Ss.getBrowser(),this.browserVersion=Ss.getVersion(),this.pack=Lh,this.unpack=Ph,this.supports=(function(){const e={browser:Ss.isBrowserSupported(),webRTC:Ss.isWebRTCSupported(),audioVideo:!1,data:!1,binaryBlob:!1,reliable:!1};if(!e.webRTC)return e;let n;try{n=new RTCPeerConnection(Qc),e.audioVideo=!0;let i;try{i=n.createDataChannel("_PEERJSTEST",{ordered:!0}),e.data=!0,e.reliable=!!i.ordered;try{i.binaryType="blob",e.binaryBlob=!Ss.isIOS}catch{}}catch{}finally{i&&i.close()}}catch{}finally{n&&n.close()}return e})(),this.validateId=kf,this.randomToken=uu}}const Ye=new zf,Bf="PeerJS: ";class Vf{get logLevel(){return this._logLevel}set logLevel(t){this._logLevel=t}log(...t){this._logLevel>=3&&this._print(3,...t)}warn(...t){this._logLevel>=2&&this._print(2,...t)}error(...t){this._logLevel>=1&&this._print(1,...t)}setLogFunction(t){this._print=t}_print(t,...e){const n=[Bf,...e];for(const i in n)n[i]instanceof Error&&(n[i]="("+n[i].name+") "+n[i].message);t>=3?console.log(...n):t>=2?console.warn("WARNING",...n):t>=1&&console.error("ERROR",...n)}constructor(){this._logLevel=0}}var xt=new Vf,fc={},Hf=Object.prototype.hasOwnProperty,Xe="~";function Xs(){}Object.create&&(Xs.prototype=Object.create(null),new Xs().__proto__||(Xe=!1));function Gf(s,t,e){this.fn=s,this.context=t,this.once=e||!1}function fu(s,t,e,n,i){if(typeof e!="function")throw new TypeError("The listener must be a function");var r=new Gf(e,n||s,i),o=Xe?Xe+t:t;return s._events[o]?s._events[o].fn?s._events[o]=[s._events[o],r]:s._events[o].push(r):(s._events[o]=r,s._eventsCount++),s}function zr(s,t){--s._eventsCount===0?s._events=new Xs:delete s._events[t]}function ke(){this._events=new Xs,this._eventsCount=0}ke.prototype.eventNames=function(){var t=[],e,n;if(this._eventsCount===0)return t;for(n in e=this._events)Hf.call(e,n)&&t.push(Xe?n.slice(1):n);return Object.getOwnPropertySymbols?t.concat(Object.getOwnPropertySymbols(e)):t};ke.prototype.listeners=function(t){var e=Xe?Xe+t:t,n=this._events[e];if(!n)return[];if(n.fn)return[n.fn];for(var i=0,r=n.length,o=new Array(r);i<r;i++)o[i]=n[i].fn;return o};ke.prototype.listenerCount=function(t){var e=Xe?Xe+t:t,n=this._events[e];return n?n.fn?1:n.length:0};ke.prototype.emit=function(t,e,n,i,r,o){var a=Xe?Xe+t:t;if(!this._events[a])return!1;var c=this._events[a],l=arguments.length,h,u;if(c.fn){switch(c.once&&this.removeListener(t,c.fn,void 0,!0),l){case 1:return c.fn.call(c.context),!0;case 2:return c.fn.call(c.context,e),!0;case 3:return c.fn.call(c.context,e,n),!0;case 4:return c.fn.call(c.context,e,n,i),!0;case 5:return c.fn.call(c.context,e,n,i,r),!0;case 6:return c.fn.call(c.context,e,n,i,r,o),!0}for(u=1,h=new Array(l-1);u<l;u++)h[u-1]=arguments[u];c.fn.apply(c.context,h)}else{var f=c.length,p;for(u=0;u<f;u++)switch(c[u].once&&this.removeListener(t,c[u].fn,void 0,!0),l){case 1:c[u].fn.call(c[u].context);break;case 2:c[u].fn.call(c[u].context,e);break;case 3:c[u].fn.call(c[u].context,e,n);break;case 4:c[u].fn.call(c[u].context,e,n,i);break;default:if(!h)for(p=1,h=new Array(l-1);p<l;p++)h[p-1]=arguments[p];c[u].fn.apply(c[u].context,h)}}return!0};ke.prototype.on=function(t,e,n){return fu(this,t,e,n,!1)};ke.prototype.once=function(t,e,n){return fu(this,t,e,n,!0)};ke.prototype.removeListener=function(t,e,n,i){var r=Xe?Xe+t:t;if(!this._events[r])return this;if(!e)return zr(this,r),this;var o=this._events[r];if(o.fn)o.fn===e&&(!i||o.once)&&(!n||o.context===n)&&zr(this,r);else{for(var a=0,c=[],l=o.length;a<l;a++)(o[a].fn!==e||i&&!o[a].once||n&&o[a].context!==n)&&c.push(o[a]);c.length?this._events[r]=c.length===1?c[0]:c:zr(this,r)}return this};ke.prototype.removeAllListeners=function(t){var e;return t?(e=Xe?Xe+t:t,this._events[e]&&zr(this,e)):(this._events=new Xs,this._eventsCount=0),this};ke.prototype.off=ke.prototype.removeListener;ke.prototype.addListener=ke.prototype.on;ke.prefixed=Xe;ke.EventEmitter=ke;fc=ke;var Ii={};Li(Ii,"ConnectionType",()=>ii);Li(Ii,"PeerErrorType",()=>ye);Li(Ii,"BaseConnectionErrorType",()=>ua);Li(Ii,"DataConnectionErrorType",()=>dc);Li(Ii,"SerializationType",()=>ao);Li(Ii,"SocketEventType",()=>Qn);Li(Ii,"ServerMessageType",()=>Ne);var ii=(function(s){return s.Data="data",s.Media="media",s})({}),ye=(function(s){return s.BrowserIncompatible="browser-incompatible",s.Disconnected="disconnected",s.InvalidID="invalid-id",s.InvalidKey="invalid-key",s.Network="network",s.PeerUnavailable="peer-unavailable",s.SslUnavailable="ssl-unavailable",s.ServerError="server-error",s.SocketError="socket-error",s.SocketClosed="socket-closed",s.UnavailableID="unavailable-id",s.WebRTC="webrtc",s})({}),ua=(function(s){return s.NegotiationFailed="negotiation-failed",s.ConnectionClosed="connection-closed",s})({}),dc=(function(s){return s.NotOpenYet="not-open-yet",s.MessageToBig="message-too-big",s})({}),ao=(function(s){return s.Binary="binary",s.BinaryUTF8="binary-utf8",s.JSON="json",s.None="raw",s})({}),Qn=(function(s){return s.Message="message",s.Disconnected="disconnected",s.Error="error",s.Close="close",s})({}),Ne=(function(s){return s.Heartbeat="HEARTBEAT",s.Candidate="CANDIDATE",s.Offer="OFFER",s.Answer="ANSWER",s.Open="OPEN",s.Error="ERROR",s.IdTaken="ID-TAKEN",s.InvalidKey="INVALID-KEY",s.Leave="LEAVE",s.Expire="EXPIRE",s})({});const du="1.5.5";class Wf extends fc.EventEmitter{constructor(t,e,n,i,r,o=5e3){super(),this.pingInterval=o,this._disconnected=!0,this._messagesQueue=[];const a=t?"wss://":"ws://";this._baseUrl=a+e+":"+n+i+"peerjs?key="+r}start(t,e){this._id=t;const n=`${this._baseUrl}&id=${t}&token=${e}`;this._socket||!this._disconnected||(this._socket=new WebSocket(n+"&version="+du),this._disconnected=!1,this._socket.onmessage=i=>{let r;try{r=JSON.parse(i.data),xt.log("Server message received:",r)}catch{xt.log("Invalid server message",i.data);return}this.emit(Qn.Message,r)},this._socket.onclose=i=>{this._disconnected||(xt.log("Socket closed.",i),this._cleanup(),this._disconnected=!0,this.emit(Qn.Disconnected))},this._socket.onopen=()=>{this._disconnected||(this._sendQueuedMessages(),xt.log("Socket open"),this._scheduleHeartbeat())})}_scheduleHeartbeat(){this._wsPingTimer=setTimeout(()=>{this._sendHeartbeat()},this.pingInterval)}_sendHeartbeat(){if(!this._wsOpen()){xt.log("Cannot send heartbeat, because socket closed");return}const t=JSON.stringify({type:Ne.Heartbeat});this._socket.send(t),this._scheduleHeartbeat()}_wsOpen(){return!!this._socket&&this._socket.readyState===1}_sendQueuedMessages(){const t=[...this._messagesQueue];this._messagesQueue=[];for(const e of t)this.send(e)}send(t){if(this._disconnected)return;if(!this._id){this._messagesQueue.push(t);return}if(!t.type){this.emit(Qn.Error,"Invalid message");return}if(!this._wsOpen())return;const e=JSON.stringify(t);this._socket.send(e)}close(){this._disconnected||(this._cleanup(),this._disconnected=!0)}_cleanup(){this._socket&&(this._socket.onopen=this._socket.onmessage=this._socket.onclose=null,this._socket.close(),this._socket=void 0),clearTimeout(this._wsPingTimer)}}class pu{constructor(t){this.connection=t}startConnection(t){const e=this._startPeerConnection();if(this.connection.peerConnection=e,this.connection.type===ii.Media&&t._stream&&this._addTracksToConnection(t._stream,e),t.originator){const n=this.connection,i={ordered:!!t.reliable},r=e.createDataChannel(n.label,i);n._initializeDataChannel(r),this._makeOffer()}else this.handleSDP("OFFER",t.sdp)}_startPeerConnection(){xt.log("Creating RTCPeerConnection.");const t=new RTCPeerConnection(this.connection.provider.options.config);return this._setupListeners(t),t}_setupListeners(t){const e=this.connection.peer,n=this.connection.connectionId,i=this.connection.type,r=this.connection.provider;xt.log("Listening for ICE candidates."),t.onicecandidate=o=>{!o.candidate||!o.candidate.candidate||(xt.log(`Received ICE candidates for ${e}:`,o.candidate),r.socket.send({type:Ne.Candidate,payload:{candidate:o.candidate,type:i,connectionId:n},dst:e}))},t.oniceconnectionstatechange=()=>{switch(t.iceConnectionState){case"failed":xt.log("iceConnectionState is failed, closing connections to "+e),this.connection.emitError(ua.NegotiationFailed,"Negotiation of connection to "+e+" failed."),this.connection.close();break;case"closed":xt.log("iceConnectionState is closed, closing connections to "+e),this.connection.emitError(ua.ConnectionClosed,"Connection to "+e+" closed."),this.connection.close();break;case"disconnected":xt.log("iceConnectionState changed to disconnected on the connection with "+e);break;case"completed":t.onicecandidate=()=>{};break}this.connection.emit("iceStateChanged",t.iceConnectionState)},xt.log("Listening for data channel"),t.ondatachannel=o=>{xt.log("Received data channel");const a=o.channel;r.getConnection(e,n)._initializeDataChannel(a)},xt.log("Listening for remote stream"),t.ontrack=o=>{xt.log("Received remote stream");const a=o.streams[0],c=r.getConnection(e,n);if(c.type===ii.Media){const l=c;this._addStreamToMediaConnection(a,l)}}}cleanup(){xt.log("Cleaning up PeerConnection to "+this.connection.peer);const t=this.connection.peerConnection;if(!t)return;this.connection.peerConnection=null,t.onicecandidate=t.oniceconnectionstatechange=t.ondatachannel=t.ontrack=()=>{};const e=t.signalingState!=="closed";let n=!1;const i=this.connection.dataChannel;i&&(n=!!i.readyState&&i.readyState!=="closed"),(e||n)&&t.close()}async _makeOffer(){const t=this.connection.peerConnection,e=this.connection.provider;try{const n=await t.createOffer(this.connection.options.constraints);xt.log("Created offer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await t.setLocalDescription(n),xt.log("Set localDescription:",n,`for:${this.connection.peer}`);let i={sdp:n,type:this.connection.type,connectionId:this.connection.connectionId,metadata:this.connection.metadata};if(this.connection.type===ii.Data){const r=this.connection;i={...i,label:r.label,reliable:r.reliable,serialization:r.serialization}}e.socket.send({type:Ne.Offer,payload:i,dst:this.connection.peer})}catch(i){i!="OperationError: Failed to set local offer sdp: Called in wrong state: kHaveRemoteOffer"&&(e.emitError(ye.WebRTC,i),xt.log("Failed to setLocalDescription, ",i))}}catch(n){e.emitError(ye.WebRTC,n),xt.log("Failed to createOffer, ",n)}}async _makeAnswer(){const t=this.connection.peerConnection,e=this.connection.provider;try{const n=await t.createAnswer();xt.log("Created answer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await t.setLocalDescription(n),xt.log("Set localDescription:",n,`for:${this.connection.peer}`),e.socket.send({type:Ne.Answer,payload:{sdp:n,type:this.connection.type,connectionId:this.connection.connectionId},dst:this.connection.peer})}catch(i){e.emitError(ye.WebRTC,i),xt.log("Failed to setLocalDescription, ",i)}}catch(n){e.emitError(ye.WebRTC,n),xt.log("Failed to create answer, ",n)}}async handleSDP(t,e){e=new RTCSessionDescription(e);const n=this.connection.peerConnection,i=this.connection.provider;xt.log("Setting remote description",e);const r=this;try{await n.setRemoteDescription(e),xt.log(`Set remoteDescription:${t} for:${this.connection.peer}`),t==="OFFER"&&await r._makeAnswer()}catch(o){i.emitError(ye.WebRTC,o),xt.log("Failed to setRemoteDescription, ",o)}}async handleCandidate(t){xt.log("handleCandidate:",t);try{await this.connection.peerConnection.addIceCandidate(t),xt.log(`Added ICE candidate for:${this.connection.peer}`)}catch(e){this.connection.provider.emitError(ye.WebRTC,e),xt.log("Failed to handleCandidate, ",e)}}_addTracksToConnection(t,e){if(xt.log(`add tracks from stream ${t.id} to peer connection`),!e.addTrack)return xt.error("Your browser does't support RTCPeerConnection#addTrack. Ignored.");t.getTracks().forEach(n=>{e.addTrack(n,t)})}_addStreamToMediaConnection(t,e){xt.log(`add stream ${t.id} to media connection ${e.connectionId}`),e.addStream(t)}}class mu extends fc.EventEmitter{emitError(t,e){xt.error("Error:",e),this.emit("error",new Xf(`${t}`,e))}}class Xf extends Error{constructor(t,e){typeof e=="string"?super(e):(super(),Object.assign(this,e)),this.type=t}}class gu extends mu{get open(){return this._open}constructor(t,e,n){super(),this.peer=t,this.provider=e,this.options=n,this._open=!1,this.metadata=n.metadata}}var oc;const Gs=class Gs extends gu{get type(){return ii.Media}get localStream(){return this._localStream}get remoteStream(){return this._remoteStream}constructor(t,e,n){super(t,e,n),this._localStream=this.options._stream,this.connectionId=this.options.connectionId||Gs.ID_PREFIX+Ye.randomToken(),this._negotiator=new pu(this),this._localStream&&this._negotiator.startConnection({_stream:this._localStream,originator:!0})}_initializeDataChannel(t){this.dataChannel=t,this.dataChannel.onopen=()=>{xt.log(`DC#${this.connectionId} dc connection success`),this.emit("willCloseOnRemote")},this.dataChannel.onclose=()=>{xt.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}addStream(t){xt.log("Receiving stream",t),this._remoteStream=t,super.emit("stream",t)}handleMessage(t){const e=t.type,n=t.payload;switch(t.type){case Ne.Answer:this._negotiator.handleSDP(e,n.sdp),this._open=!0;break;case Ne.Candidate:this._negotiator.handleCandidate(n.candidate);break;default:xt.warn(`Unrecognized message type:${e} from peer:${this.peer}`);break}}answer(t,e={}){if(this._localStream){xt.warn("Local stream already exists on this MediaConnection. Are you answering a call twice?");return}this._localStream=t,e&&e.sdpTransform&&(this.options.sdpTransform=e.sdpTransform),this._negotiator.startConnection({...this.options._payload,_stream:t});const n=this.provider._getMessages(this.connectionId);for(const i of n)this.handleMessage(i);this._open=!0}close(){this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this._localStream=null,this._remoteStream=null,this.provider&&(this.provider._removeConnection(this),this.provider=null),this.options&&this.options._stream&&(this.options._stream=null),this.open&&(this._open=!1,super.emit("close"))}};oc=new WeakMap,Ms(Gs,oc,Gs.ID_PREFIX="mc_");let qr=Gs;class $f{constructor(t){this._options=t}_buildRequest(t){const e=this._options.secure?"https":"http",{host:n,port:i,path:r,key:o}=this._options,a=new URL(`${e}://${n}:${i}${r}${o}/${t}`);return a.searchParams.set("ts",`${Date.now()}${Math.random()}`),a.searchParams.set("version",du),fetch(a.href,{referrerPolicy:this._options.referrerPolicy})}async retrieveId(){try{const t=await this._buildRequest("id");if(t.status!==200)throw new Error(`Error. Status:${t.status}`);return t.text()}catch(t){xt.error("Error retrieving ID",t);let e="";throw this._options.path==="/"&&this._options.host!==Ye.CLOUD_HOST&&(e=" If you passed in a `path` to your self-hosted PeerServer, you'll also need to pass in that same path when creating a new Peer."),new Error("Could not get an ID from the server."+e)}}async listAllPeers(){try{const t=await this._buildRequest("peers");if(t.status!==200){if(t.status===401){let e="";throw this._options.host===Ye.CLOUD_HOST?e="It looks like you're using the cloud server. You can email team@peerjs.com to enable peer listing for your API key.":e="You need to enable `allow_discovery` on your self-hosted PeerServer to use this feature.",new Error("It doesn't look like you have permission to list peers IDs. "+e)}throw new Error(`Error. Status:${t.status}`)}return t.json()}catch(t){throw xt.error("Error retrieving list peers",t),new Error("Could not get list peers from the server."+t)}}}var ac,cc;const Si=class Si extends gu{get type(){return ii.Data}constructor(t,e,n){super(t,e,n),this.connectionId=this.options.connectionId||Si.ID_PREFIX+uu(),this.label=this.options.label||this.connectionId,this.reliable=!!this.options.reliable,this._negotiator=new pu(this),this._negotiator.startConnection(this.options._payload||{originator:!0,reliable:this.reliable})}_initializeDataChannel(t){this.dataChannel=t,this.dataChannel.onopen=()=>{xt.log(`DC#${this.connectionId} dc connection success`),this._open=!0,this.emit("open")},this.dataChannel.onmessage=e=>{xt.log(`DC#${this.connectionId} dc onmessage:`,e.data)},this.dataChannel.onclose=()=>{xt.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}close(t){if(t!=null&&t.flush){this.send({__peerData:{type:"close"}});return}this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this.provider&&(this.provider._removeConnection(this),this.provider=null),this.dataChannel&&(this.dataChannel.onopen=null,this.dataChannel.onmessage=null,this.dataChannel.onclose=null,this.dataChannel=null),this.open&&(this._open=!1,super.emit("close"))}send(t,e=!1){if(!this.open){this.emitError(dc.NotOpenYet,"Connection is not open. You should listen for the `open` event before sending messages.");return}return this._send(t,e)}async handleMessage(t){const e=t.payload;switch(t.type){case Ne.Answer:await this._negotiator.handleSDP(t.type,e.sdp);break;case Ne.Candidate:await this._negotiator.handleCandidate(e.candidate);break;default:xt.warn("Unrecognized message type:",t.type,"from peer:",this.peer);break}}};ac=new WeakMap,cc=new WeakMap,Ms(Si,ac,Si.ID_PREFIX="dc_"),Ms(Si,cc,Si.MAX_BUFFERED_AMOUNT=8388608);let Yr=Si;class pc extends Yr{get bufferSize(){return this._bufferSize}_initializeDataChannel(t){super._initializeDataChannel(t),this.dataChannel.binaryType="arraybuffer",this.dataChannel.addEventListener("message",e=>this._handleDataMessage(e))}_bufferedSend(t){(this._buffering||!this._trySend(t))&&(this._buffer.push(t),this._bufferSize=this._buffer.length)}_trySend(t){if(!this.open)return!1;if(this.dataChannel.bufferedAmount>Yr.MAX_BUFFERED_AMOUNT)return this._buffering=!0,setTimeout(()=>{this._buffering=!1,this._tryBuffer()},50),!1;try{this.dataChannel.send(t)}catch(e){return xt.error(`DC#:${this.connectionId} Error when sending:`,e),this._buffering=!0,this.close(),!1}return!0}_tryBuffer(){if(!this.open||this._buffer.length===0)return;const t=this._buffer[0];this._trySend(t)&&(this._buffer.shift(),this._bufferSize=this._buffer.length,this._tryBuffer())}close(t){if(t!=null&&t.flush){this.send({__peerData:{type:"close"}});return}this._buffer=[],this._bufferSize=0,super.close()}constructor(...t){super(...t),this._buffer=[],this._bufferSize=0,this._buffering=!1}}class vo extends pc{close(t){super.close(t),this._chunkedData={}}constructor(t,e,n){super(t,e,n),this.chunker=new hu,this.serialization=ao.Binary,this._chunkedData={}}_handleDataMessage({data:t}){const e=Ph(t),n=e.__peerData;if(n){if(n.type==="close"){this.close();return}this._handleChunk(e);return}this.emit("data",e)}_handleChunk(t){const e=t.__peerData,n=this._chunkedData[e]||{data:[],count:0,total:t.total};if(n.data[t.n]=new Uint8Array(t.data),n.count++,this._chunkedData[e]=n,n.total===n.count){delete this._chunkedData[e];const i=Ff(n.data);this._handleDataMessage({data:i})}}_send(t,e){const n=Lh(t);if(n instanceof Promise)return this._send_blob(n);if(!e&&n.byteLength>this.chunker.chunkedMTU){this._sendChunks(n);return}this._bufferedSend(n)}async _send_blob(t){const e=await t;if(e.byteLength>this.chunker.chunkedMTU){this._sendChunks(e);return}this._bufferedSend(e)}_sendChunks(t){const e=this.chunker.chunk(t);xt.log(`DC#${this.connectionId} Try to send ${e.length} chunks...`);for(const n of e)this.send(n,!0)}}class qf extends pc{_handleDataMessage({data:t}){super.emit("data",t)}_send(t,e){this._bufferedSend(t)}constructor(...t){super(...t),this.serialization=ao.None}}class Yf extends pc{_handleDataMessage({data:t}){const e=this.parse(this.decoder.decode(t)),n=e.__peerData;if(n&&n.type==="close"){this.close();return}this.emit("data",e)}_send(t,e){const n=this.encoder.encode(this.stringify(t));if(n.byteLength>=Ye.chunkedMTU){this.emitError(dc.MessageToBig,"Message too big for JSON channel");return}this._bufferedSend(n)}constructor(...t){super(...t),this.serialization=ao.JSON,this.encoder=new TextEncoder,this.decoder=new TextDecoder,this.stringify=JSON.stringify,this.parse=JSON.parse}}var lc;const Ws=class Ws extends mu{get id(){return this._id}get options(){return this._options}get open(){return this._open}get socket(){return this._socket}get connections(){const t=Object.create(null);for(const[e,n]of this._connections)t[e]=n;return t}get destroyed(){return this._destroyed}get disconnected(){return this._disconnected}constructor(t,e){super(),this._serializers={raw:qf,json:Yf,binary:vo,"binary-utf8":vo,default:vo},this._id=null,this._lastServerId=null,this._destroyed=!1,this._disconnected=!1,this._open=!1,this._connections=new Map,this._lostMessages=new Map;let n;if(t&&t.constructor==Object?e=t:t&&(n=t.toString()),e={debug:0,host:Ye.CLOUD_HOST,port:Ye.CLOUD_PORT,path:"/",key:Ws.DEFAULT_KEY,token:Ye.randomToken(),config:Ye.defaultConfig,referrerPolicy:"strict-origin-when-cross-origin",serializers:{},...e},this._options=e,this._serializers={...this._serializers,...this.options.serializers},this._options.host==="/"&&(this._options.host=window.location.hostname),this._options.path&&(this._options.path[0]!=="/"&&(this._options.path="/"+this._options.path),this._options.path[this._options.path.length-1]!=="/"&&(this._options.path+="/")),this._options.secure===void 0&&this._options.host!==Ye.CLOUD_HOST?this._options.secure=Ye.isSecure():this._options.host==Ye.CLOUD_HOST&&(this._options.secure=!0),this._options.logFunction&&xt.setLogFunction(this._options.logFunction),xt.logLevel=this._options.debug||0,this._api=new $f(e),this._socket=this._createServerConnection(),!Ye.supports.audioVideo&&!Ye.supports.data){this._delayedAbort(ye.BrowserIncompatible,"The current browser does not support WebRTC");return}if(n&&!Ye.validateId(n)){this._delayedAbort(ye.InvalidID,`ID "${n}" is invalid`);return}n?this._initialize(n):this._api.retrieveId().then(i=>this._initialize(i)).catch(i=>this._abort(ye.ServerError,i))}_createServerConnection(){const t=new Wf(this._options.secure,this._options.host,this._options.port,this._options.path,this._options.key,this._options.pingInterval);return t.on(Qn.Message,e=>{this._handleMessage(e)}),t.on(Qn.Error,e=>{this._abort(ye.SocketError,e)}),t.on(Qn.Disconnected,()=>{this.disconnected||(this.emitError(ye.Network,"Lost connection to server."),this.disconnect())}),t.on(Qn.Close,()=>{this.disconnected||this._abort(ye.SocketClosed,"Underlying socket is already closed.")}),t}_initialize(t){this._id=t,this.socket.start(t,this._options.token)}_handleMessage(t){const e=t.type,n=t.payload,i=t.src;switch(e){case Ne.Open:this._lastServerId=this.id,this._open=!0,this.emit("open",this.id);break;case Ne.Error:this._abort(ye.ServerError,n.msg);break;case Ne.IdTaken:this._abort(ye.UnavailableID,`ID "${this.id}" is taken`);break;case Ne.InvalidKey:this._abort(ye.InvalidKey,`API KEY "${this._options.key}" is invalid`);break;case Ne.Leave:xt.log(`Received leave message from ${i}`),this._cleanupPeer(i),this._connections.delete(i);break;case Ne.Expire:this.emitError(ye.PeerUnavailable,`Could not connect to peer ${i}`);break;case Ne.Offer:{const r=n.connectionId;let o=this.getConnection(i,r);if(o&&(o.close(),xt.warn(`Offer received for existing Connection ID:${r}`)),n.type===ii.Media){const c=new qr(i,this,{connectionId:r,_payload:n,metadata:n.metadata});o=c,this._addConnection(i,o),this.emit("call",c)}else if(n.type===ii.Data){const c=new this._serializers[n.serialization](i,this,{connectionId:r,_payload:n,metadata:n.metadata,label:n.label,serialization:n.serialization,reliable:n.reliable});o=c,this._addConnection(i,o),this.emit("connection",c)}else{xt.warn(`Received malformed connection type:${n.type}`);return}const a=this._getMessages(r);for(const c of a)o.handleMessage(c);break}default:{if(!n){xt.warn(`You received a malformed message from ${i} of type ${e}`);return}const r=n.connectionId,o=this.getConnection(i,r);o&&o.peerConnection?o.handleMessage(t):r?this._storeMessage(r,t):xt.warn("You received an unrecognized message:",t);break}}}_storeMessage(t,e){this._lostMessages.has(t)||this._lostMessages.set(t,[]),this._lostMessages.get(t).push(e)}_getMessages(t){const e=this._lostMessages.get(t);return e?(this._lostMessages.delete(t),e):[]}connect(t,e={}){if(e={serialization:"default",...e},this.disconnected){xt.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect, or call reconnect on this peer if you believe its ID to still be available."),this.emitError(ye.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}const n=new this._serializers[e.serialization](t,this,e);return this._addConnection(t,n),n}call(t,e,n={}){if(this.disconnected){xt.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect."),this.emitError(ye.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}if(!e){xt.error("To call a peer, you must provide a stream from your browser's `getUserMedia`.");return}const i=new qr(t,this,{...n,_stream:e});return this._addConnection(t,i),i}_addConnection(t,e){xt.log(`add connection ${e.type}:${e.connectionId} to peerId:${t}`),this._connections.has(t)||this._connections.set(t,[]),this._connections.get(t).push(e)}_removeConnection(t){const e=this._connections.get(t.peer);if(e){const n=e.indexOf(t);n!==-1&&e.splice(n,1)}this._lostMessages.delete(t.connectionId)}getConnection(t,e){const n=this._connections.get(t);if(!n)return null;for(const i of n)if(i.connectionId===e)return i;return null}_delayedAbort(t,e){setTimeout(()=>{this._abort(t,e)},0)}_abort(t,e){xt.error("Aborting!"),this.emitError(t,e),this._lastServerId?this.disconnect():this.destroy()}destroy(){this.destroyed||(xt.log(`Destroy peer with ID:${this.id}`),this.disconnect(),this._cleanup(),this._destroyed=!0,this.emit("close"))}_cleanup(){for(const t of this._connections.keys())this._cleanupPeer(t),this._connections.delete(t);this.socket.removeAllListeners()}_cleanupPeer(t){const e=this._connections.get(t);if(e)for(const n of e)n.close()}disconnect(){if(this.disconnected)return;const t=this.id;xt.log(`Disconnect peer with ID:${t}`),this._disconnected=!0,this._open=!1,this.socket.close(),this._lastServerId=t,this._id=null,this.emit("disconnected",t)}reconnect(){if(this.disconnected&&!this.destroyed)xt.log(`Attempting reconnection to server with ID ${this._lastServerId}`),this._disconnected=!1,this._initialize(this._lastServerId);else{if(this.destroyed)throw new Error("This peer cannot reconnect to the server. It has already been destroyed.");if(!this.disconnected&&!this.open)xt.error("In a hurry? We're still trying to make the initial connection!");else throw new Error(`Peer ${this.id} cannot reconnect because it is not disconnected from the server!`)}}listAllPeers(t=e=>{}){this._api.listAllPeers().then(e=>t(e)).catch(e=>this._abort(ye.ServerError,e))}};lc=new WeakMap,Ms(Ws,lc,Ws.DEFAULT_KEY="peerjs");let jr=Ws;const fa=4,mc=20,da="ABCDEFGHJKLMNPQRSTUVWXYZ",_u=5,jf=100,Kf=5,Jf=6e4,vu=6,xu=2.5,tl=5,Zf=110,Kr=["#e74c3c","#3498db","#2ecc71","#f1c40f","#9b59b6","#e67e22","#1abc9c","#ecf0f1","#ff6fb5","#34495e"],yu=1,Mu=2,pa=4,Fs=8,Me=(s,t,e)=>s<t?t:s>e?e:s,Ue=(s,t,e)=>s+(t-s)*e;function $s(s,t,e){let n=t-s;for(;n>Math.PI;)n-=Math.PI*2;for(;n<-Math.PI;)n+=Math.PI*2;return s+n*e}const pt=s=>Math.round(s*100)/100,se=[{id:"fists",name:"Poings",dmg:16,rate:.42,mag:0,reload:0,range:2.8,spread:0,pellets:1,auto:!0,zoom:1.15,color:"#f1c27d",melee:!0},{id:"pistol",name:"Pistolet",dmg:24,rate:.26,mag:12,reload:1.1,range:130,spread:.01,pellets:1,auto:!1,zoom:1.35,color:"#9aa4ad"},{id:"smg",name:"Mitraillette",dmg:13,rate:.075,mag:32,reload:1.4,range:90,spread:.032,pellets:1,auto:!0,zoom:1.35,color:"#5d6d7e"},{id:"rifle",name:"Fusil d'assaut",dmg:19,rate:.11,mag:30,reload:1.7,range:180,spread:.018,pellets:1,auto:!0,zoom:1.7,color:"#6e5a3c"},{id:"shotgun",name:"Fusil à pompe",dmg:12,rate:.85,mag:6,reload:2,range:40,spread:.075,pellets:8,auto:!1,zoom:1.25,color:"#7b4a2a"},{id:"sniper",name:"Sniper",dmg:95,rate:1.3,mag:5,reload:2.2,range:450,spread:0,pellets:1,auto:!1,zoom:5,color:"#2e4053",scope:!0},{id:"rocket",name:"Lance-roquettes",dmg:140,rate:1.5,mag:1,reload:1.6,range:320,spread:0,pellets:1,auto:!1,zoom:1.5,color:"#4a5d23",projectile:!0,speed:75,radius:8},{id:"laser",name:"Yeux laser",dmg:9,rate:.07,mag:0,reload:0,range:200,spread:0,pellets:1,auto:!0,zoom:1.4,color:"#ff2020",beam:!0,secret:!0}],ti=Object.fromEntries(se.map((s,t)=>[s.id,t])),Qf=1.6,td=140,Su=8,ed=.2,nn=[{id:"compact",name:"Bulle",cls:"Citadine",len:3.7,wid:1.8,hei:1.55,maxSpeed:40,accel:15,brake:32,steer:.62,grip:7.5,hp:600},{id:"sport",name:"Comète",cls:"Sportive",len:4.4,wid:1.95,hei:1.25,maxSpeed:60,accel:23,brake:38,steer:.55,grip:8.5,hp:700},{id:"super",name:"Éclair",cls:"Supercar",len:4.6,wid:2.05,hei:1.1,maxSpeed:74,accel:29,brake:42,steer:.5,grip:9.5,hp:650},{id:"muscle",name:"Taureau",cls:"Muscle car",len:4.9,wid:2,hei:1.35,maxSpeed:62,accel:25,brake:34,steer:.55,grip:5.2,hp:850},{id:"suv",name:"Grizzly",cls:"SUV",len:4.8,wid:2.2,hei:2,maxSpeed:47,accel:16,brake:30,steer:.55,grip:7,hp:1100},{id:"van",name:"Fourgon",cls:"Utilitaire",len:5.4,wid:2.25,hei:2.5,maxSpeed:40,accel:12,brake:28,steer:.5,grip:6.5,hp:1300},{id:"police",name:"Patrouille",cls:"Police",len:4.7,wid:2,hei:1.45,maxSpeed:57,accel:21,brake:38,steer:.55,grip:8,hp:900,siren:!0},{id:"moto",name:"Flèche",cls:"Moto",len:2.2,wid:.8,hei:1.2,maxSpeed:64,accel:27,brake:36,steer:.75,grip:9,hp:300,bike:!0}];Object.fromEntries(nn.map((s,t)=>[s.id,t]));const ei=["#d62828","#f77f00","#fcbf49","#2a9d8f","#1d3557","#457b9d","#8338ec","#ff006e","#f1faee","#222222","#6a994e","#b5838d"],si=8,wi=64,hn=16,He=wi+hn,ge=(si*He+hn)/2,de=430,Qs=4,ae=.2;function nd(s){return function(){s|=0,s=s+1831565813|0;let t=Math.imul(s^s>>>15,1|s);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}const el=["#e8d5b7","#c9ada7","#9a8c98","#f2cc8f","#81b29a","#e07a5f","#a8dadc","#cdb4db","#b8c0ff","#ffd6a5","#d4a373","#8ecae6","#bde0fe","#f4a261"],id={"1,1":"garage","2,1":"hospital","5,2":"park","2,5":"park","4,3":"bank","6,5":"jewelry","1,6":"store","6,1":"store","3,5":"store","0,3":"park"};function bu(s=20261221){const t=nd(s),e=[];for(let M=0;M<=si;M++)e.push(-ge+hn/2+M*He);const n=[],i=[],r=[],o=[],a=[],c=[],l=[],h=[];let u=null,f=null;const p=(M,v,x,A,E,w,R="building",b={})=>{const y={x0:M,z0:v,x1:x,z1:A,h:E,color:w,kind:R,...b};return i.push(y),y};for(let M=0;M<si;M++)for(let v=0;v<si;v++){const x=e[M]+hn/2,A=e[v]+hn/2,E=x+wi,w=A+wi,R=(x+E)/2,b=(A+w)/2,y=id[`${M},${v}`]||"city";n.push({i:M,j:v,x0:x,z0:A,x1:E,z1:w,type:y});const P=x+Qs,N=A+Qs,O=E-Qs,B=w-Qs,q=Math.hypot(R,b),W=Math.max(0,1-q/260);l.push([x+1.2,A+1.2],[E-1.2,A+1.2],[x+1.2,w-1.2],[E-1.2,w-1.2]);const Y=(z,Q,tt,rt)=>{const wt=t(),$t=[];if(wt<.25)$t.push([z,Q,tt,rt]);else if(wt<.55)if(tt-z>rt-Q||t()<.5){const X=(z+tt)/2;$t.push([z,Q,X-1.5,rt],[X+1.5,Q,tt,rt])}else{const X=(Q+rt)/2;$t.push([z,Q,tt,X-1.5],[z,X+1.5,tt,rt])}else{const X=(z+tt)/2,nt=(Q+rt)/2;$t.push([z,Q,X-1.5,nt-1.5],[X+1.5,Q,tt,nt-1.5],[z,nt+1.5,X-1.5,rt],[X+1.5,nt+1.5,tt,rt])}for(const[X,nt,gt,I]of $t){if(t()<.1&&$t.length>1){h.push({kind:"parking",x0:X,z0:nt,x1:gt,z1:I});continue}const Z=t()*2,ot=8+t()*18+W*(20+t()*55);p(X+Z,nt+Z,gt-Z,I-Z,Math.round(ot),el[t()*el.length|0])}};if(y==="city")Y(P,N,O,B);else if(y==="park"){for(let z=0;z<16;z++){const Q=P+3+t()*(O-P-6),tt=N+3+t()*(B-N-6),rt=.8+t()*.7;c.push({x:Q,z:tt,s:rt,kind:t()<.4?"pine":"round"}),p(Q-.4,tt-.4,Q+.4,tt+.4,4,"#6b4f2a","tree")}h.push({kind:"grass",x0:P,z0:N,x1:O,z1:B}),h.push({kind:"fountain",x:R,z:b}),p(R-2.5,b-2.5,R+2.5,b+2.5,1.2,"#b0b8c0","fountain")}else if(y==="garage"){p(P,N,O,N+18,9,"#5c677d","garage"),u={x:R,z:b+6,slots:[]};for(let z=0;z<8;z++){const Q=z<4?0:1,tt=z%4;u.slots.push({x:P+7+tt*14,z:N+26+Q*14,yaw:0,v:z})}h.push({kind:"asphalt",x0:P,z0:N+18,x1:O,z1:B}),a.push([R-8,w-1.5],[R+8,w-1.5],[x+1.5,b+10],[E-1.5,b+10])}else if(y==="hospital")f=p(R-20,N,R+20,N+28,22,"#f8f9fa","hospital"),h.push({kind:"asphalt",x0:P,z0:N+28,x1:O,z1:B}),a.push([R-10,N+32],[R,N+32],[R+10,N+32],[R-5,N+36],[R+5,N+36]);else if(y==="bank"){p(R-20,N+2,R+20,B-14,30,"#d9d4c7","bank");for(let z=0;z<6;z++)h.push({kind:"column",x:R-17+z*6.8,z:B-12});h.push({kind:"plaza",x0:P,z0:B-14,x1:O,z1:B}),r.push({id:r.length,kind:"bank",name:"Banque Centrale",x:R,z:B-8,reward:32e3,duration:40,wanted:4,cooldown:150})}else if(y==="jewelry"||y==="store"){const z=y==="jewelry",Q=z?26:20,tt=z?16:13;p(R-Q/2,B-tt-4,R+Q/2,B-4,z?8:5.5,z?"#3d405b":"#f4f1de",y,{awning:z?"#e9c46a":"#2a9d8f"}),Y(P,N,O,B-tt-9);const rt=["Supérette du Port","Épicerie Nuit","Mini-Market 24/7"];r.push(z?{id:r.length,kind:"jewelry",name:"Bijouterie Diamant",x:R,z:B-1,reward:14e3,duration:25,wanted:3,cooldown:120}:{id:r.length,kind:"store",name:rt[r.filter(wt=>wt.kind==="store").length%3],x:R,z:B-1,reward:4500,duration:14,wanted:2,cooldown:90})}}for(let M=0;M<90;M++){const v=t()*Math.PI*2,x=ge+14+t()*(de-ge-22),A=Math.cos(v)*x,E=Math.sin(v)*x;Math.abs(A)<ge+10&&Math.abs(E)<ge+10||Math.abs(A)>de-6||Math.abs(E)>de-6||(c.push({x:A,z:E,s:1+t()*.8,kind:t()<.5?"pine":"round"}),p(A-.45,E-.45,A+.45,E+.45,4,"#6b4f2a","tree"))}const m=["health","armor","cash"];let _=0;for(const M of n){if((M.i+M.j*3)%4!==0)continue;const v=_%4,x=v%2?M.x1-2.2:M.x0+2.2,A=v<2?M.z0+(M.z1-M.z0)/2:M.z1-2.2;o.push({id:_,kind:m[_%3],x,z:A}),_++}const g=new Map,d=M=>Math.floor((M+de)/He);for(const M of i)for(let v=d(M.x0);v<=d(M.x1);v++)for(let x=d(M.z0);x<=d(M.z1);x++){const A=v*1e3+x;g.has(A)||g.set(A,[]),g.get(A).push(M)}return{roads:e,blocks:n,obstacles:i,heists:r,pickups:o,spawns:a,trees:c,lamps:l,props:h,garage:u,hospital:f,grid:g,cellOf:d}}function sd(s,t,e,n=4){const i=[],r=s.cellOf(t-n),o=s.cellOf(t+n),a=s.cellOf(e-n),c=s.cellOf(e+n);for(let l=r;l<=o;l++)for(let h=a;h<=c;h++){const u=s.grid.get(l*1e3+h);if(u)for(const f of u)i.includes(f)||i.push(f)}return i}function Jn(s,t,e,n=0){let i=null;for(const o of sd(s,t.x,t.z,e+1)){if(o.h<=n+.3)continue;const a=Math.max(o.x0,Math.min(t.x,o.x1)),c=Math.max(o.z0,Math.min(t.z,o.z1));let l=t.x-a,h=t.z-c;const u=l*l+h*h;if(!(u>=e*e))if(u<1e-8){const f=[[t.x-o.x0,-1,0],[o.x1-t.x,1,0],[t.z-o.z0,0,-1],[o.z1-t.z,0,1]].sort((g,d)=>g[0]-d[0]),[p,m,_]=f[0];t.x+=m*(p+e),t.z+=_*(p+e),i={nx:m,nz:_,o}}else{const f=Math.sqrt(u);l/=f,h/=f,t.x+=l*(e-f),t.z+=h*(e-f),i={nx:l,nz:h,o}}}const r=de-e;return t.x>r&&(t.x=r,i={nx:-1,nz:0}),t.x<-r&&(t.x=-r,i={nx:1,nz:0}),t.z>r&&(t.z=r,i={nx:0,nz:-1}),t.z<-r&&(t.z=-r,i={nx:0,nz:1}),i}function Br(s,t,e){const n=t-(s.roads[0]+hn/2),i=e-(s.roads[0]+hn/2);if(n<0||i<0)return 0;const r=Math.floor(n/He),o=Math.floor(i/He);return r>=si||o>=si?0:n-r*He<wi&&i-o*He<wi?ae:0}function rd(s,t,e,n,i){const r=Math.min(t,n),o=Math.max(t,n),a=Math.min(e,i),c=Math.max(e,i),l=n-t,h=i-e;for(const u of s.obstacles){if(u.h<3||u.x1<r||u.x0>o||u.z1<a||u.z0>c)continue;let f=0,p=1;if(Math.abs(l)<1e-9){if(t<u.x0||t>u.x1)continue}else{let m=(u.x0-t)/l,_=(u.x1-t)/l;m>_&&([m,_]=[_,m]),f=Math.max(f,m),p=Math.min(p,_)}if(Math.abs(h)<1e-9){if(e<u.z0||e>u.z1)continue}else{let m=(u.z0-e)/h,_=(u.z1-e)/h;m>_&&([m,_]=[_,m]),f=Math.max(f,m),p=Math.min(p,_)}if(f<=p)return!1}return!0}function nl(s,t){let e=0,n=1/0;return s.roads.forEach((i,r)=>{const o=Math.abs(i-t);o<n&&(n=o,e=r)}),e}const kn=[{id:"speed",name:"Vitesse",icon:"🏃",desc:"+8 % de vitesse à pied et de saut par niveau"},{id:"strength",name:"Force",icon:"💪",desc:"+10 % de dégâts par niveau (armes, explosions, véhicule)"},{id:"precision",name:"Précision",icon:"🎯",desc:"Dispersion −15 %/niv. Niv. 2+ : visée assistée. Niv. 5 : verrouillage auto"},{id:"health",name:"Santé",icon:"❤️",desc:"+20 PV max par niveau et régénération hors combat"},{id:"armor",name:"Blindage",icon:"🛡️",desc:"+20 de gilet à chaque réapparition et +20 de gilet max par niveau"},{id:"driving",name:"Conduite",icon:"🏎️",desc:"+6 % de vitesse et d'accélération, +10 % de résistance des véhicules"},{id:"reload",name:"Maniement",icon:"🔫",desc:"Rechargement 12 % plus rapide par niveau"},{id:"stealth",name:"Discrétion",icon:"🕶️",desc:"La police est semée 12 % plus vite par niveau"}],od=Object.fromEntries(kn.map((s,t)=>[s.id,t])),ss=5,ad=[1e3,2500,5e3,1e4,2e4],Tu=s=>s<ss?ad[s]:1/0,Eu=()=>kn.map(()=>0),dn=(s,t)=>(s&&s[od[t]])|0,Rn=s=>100+20*dn(s,"health"),tr=s=>100+20*dn(s,"armor"),il=s=>20*dn(s,"armor"),xo=s=>1+.1*dn(s,"strength"),sl=s=>1+.08*dn(s,"speed"),cd=s=>1-.15*dn(s,"precision"),rl=s=>dn(s,"precision"),ld=s=>1+.06*dn(s,"driving"),hd=s=>1+.1*dn(s,"driving"),ud=s=>1-.12*dn(s,"reload"),fd=s=>1-.12*dn(s,"stealth"),dd=s=>1.5*dn(s,"health");function ma(s){return kn.map((t,e)=>Math.max(0,Math.min(ss,(Array.isArray(s)?s[e]:0)|0)))}const Jr=4,ol=[0,0,1,3,4,4,5,2],pd=18,md=26,wu=120,yo=(s,t,e)=>s==="v"?t-Jr*e:t+Jr*e,al=(s,t)=>s==="v"?t>0?0:Math.PI:t>0?Math.PI/2:-Math.PI/2;class gd{constructor(t){this.map=t,this.R=t.roads,this.traffic=[],this.peds=[],this.nextT=1,this.nextP=1,this.relocT=0,this.blocks=t.blocks.filter(e=>e.type!=="park")}plan(t){const e=this.R;let n=-1;if(t.dir>0){for(let a=0;a<e.length;a++)if(e[a]-t.s>Jr+.5){n=a;break}}else for(let a=e.length-1;a>=0;a--)if(t.s-e[a]>Jr+.5){n=a;break}if(n<0)return t.dir=-t.dir,t.s=Me(t.s,e[0]+1,e[e.length-1]-1),this.plan(t);const i=[];n+t.dir>=0&&n+t.dir<=si&&i.push(0,0,0);for(const a of[-1,1])t.ri+a>=0&&t.ri+a<=si&&i.push(a);const r=i[Math.random()*i.length|0],o=t.axis==="v"?"h":"v";t.next=r?{k:n,turn:r,at:yo(o,e[n],r)}:{k:n,turn:0,at:e[n]+t.dir*(hn/2+1)}}spawnTraffic(t){const e=this.R;for(let n=0;n<20;n++){const i=Math.random()<.5?"v":"h",r=Math.random()*e.length|0,o=Math.random()<.5?1:-1,a=e[0]+Math.random()*(e[e.length-1]-e[0]),c={id:this.nextT++,type:ol[Math.random()*ol.length|0],color:Math.random()*12|0,axis:i,ri:r,dir:o,s:a,speed:8,cruise:10+Math.random()*5,hp:wu,yaw:al(i,o)};if(this.pos(c),t){const l=Math.hypot(c.x-t[0],c.z-t[2]);if(l<70||l>200)continue}if(!this.traffic.some(l=>Math.hypot(l.x-c.x,l.z-c.z)<12))return this.plan(c),this.traffic.push(c),c}return null}pos(t){const e=yo(t.axis,this.R[t.ri],t.dir);t.axis==="v"?(t.x=e,t.z=t.s):(t.z=e,t.x=t.s)}updateTraffic(t,e){for(const n of this.traffic){const i=Math.sin(n.yaw),r=Math.cos(n.yaw);let o=!1;for(const h of e){if(h===n)continue;const u=h.x-n.x,f=h.z-n.z,p=u*i+f*r,m=Math.abs(-u*r+f*i);if(p>0&&p<10&&m<2.6){o=!0;break}}let a=n.cruise;if(n.next.turn&&Math.abs(n.next.at-n.s)<14&&(a=6),o&&(a=0),n.speed+=Me(a-n.speed,-14*t,5*t),n.s+=n.dir*n.speed*t,(n.s-n.next.at)*n.dir>=0){if(n.next.turn){const h=yo(n.axis,this.R[n.ri],n.dir);n.axis=n.axis==="v"?"h":"v",n.ri=n.next.k,n.dir=n.next.turn,n.s=h}this.plan(n)}this.pos(n);let l=al(n.axis,n.dir)-n.yaw;for(;l>Math.PI;)l-=Math.PI*2;for(;l<-Math.PI;)l+=Math.PI*2;n.yaw+=Me(l,-5*t,5*t)}}pedRect(t){return{x0:t.x0+1.8,z0:t.z0+1.8,x1:t.x1-1.8,z1:t.z1-1.8}}pedPoint(t){const e=this.pedRect(t.b),n=e.x1-e.x0,i=e.z1-e.z0,r=2*(n+i);let o=(t.t%r+r)%r;return o<n?[e.x0+o,e.z0,Math.PI/2]:(o-=n,o<i?[e.x1,e.z0+o,0]:(o-=i,o<n?[e.x1-o,e.z1,-Math.PI/2]:(o-=n,[e.x0,e.z1-o,Math.PI])))}spawnPed(t,e){for(let n=0;n<20;n++){const i=this.blocks[Math.random()*this.blocks.length|0],r=(i.x0+i.x1)/2,o=(i.z0+i.z1)/2;if(t){const u=Math.hypot(r-t[0],o-t[2]);if(u<40||u>170)continue}const a=e||{id:this.nextP++};Object.assign(a,{b:i,t:Math.random()*240,dir:Math.random()<.5?1:-1,speed:1.2+Math.random()*.5,state:0,stateT:0,look:Math.random()*1e3|0});const[c,l,h]=this.pedPoint(a);return a.x=c,a.z=l,a.yaw=a.dir>0?h:h+Math.PI,e||this.peds.push(a),a}return null}updatePeds(t,e){for(const n of this.peds){if(n.state===2){n.stateT-=t,n.stateT<=0&&this.spawnPed(e[Math.random()*e.length|0],n);continue}n.state===1&&(n.stateT-=t,n.stateT<=0&&(n.state=0)),n.t+=n.dir*(n.state===1?5:n.speed)*t;const[i,r,o]=this.pedPoint(n);n.x=i,n.z=r,n.yaw=n.dir>0?o:o+Math.PI}}scare(t,e,n){for(const i of this.peds)i.state!==2&&Math.hypot(i.x-t,i.z-e)<n&&(i.state===0&&Math.random()<.5&&(i.dir=-i.dir),i.state=1,i.stateT=6+Math.random()*4)}knockPed(t){const e=this.peds.find(n=>n.id===t);return!e||e.state===2?null:(e.state=2,e.stateT=10,this.scare(e.x,e.z,25),e)}update(t,e,n){if(e.length){for(;this.traffic.length<pd&&this.spawnTraffic(e[Math.random()*e.length|0]););for(;this.peds.length<md&&this.spawnPed(e[Math.random()*e.length|0]););if(this.updateTraffic(t,n.concat(this.traffic)),this.updatePeds(t,e),this.relocT-=t,this.relocT<=0){this.relocT=1;const i=a=>e.every(c=>Math.hypot(c[0]-a.x,c[2]-a.z)>240),r=this.traffic.find(i);r&&(this.traffic.splice(this.traffic.indexOf(r),1),this.spawnTraffic(e[Math.random()*e.length|0]));const o=this.peds.find(a=>a.state!==2&&i(a));o&&this.spawnPed(e[Math.random()*e.length|0],o)}}}removeTraffic(t){const e=this.traffic.findIndex(n=>n.id===t);return e<0?null:this.traffic.splice(e,1)[0]}snapshot(){return{R:this.traffic.map(t=>[t.id,t.type,t.color,pt(t.x),pt(t.z),pt(t.yaw),pt(t.speed)]),N:this.peds.map(t=>[t.id,pt(t.x),pt(t.z),pt(t.yaw),t.state,t.look])}}}const Ze=bu(),bs=1/mc,ze=()=>Date.now(),_d=()=>Array.from({length:24},()=>(Math.random()*16|0).toString(16)).join("");class cl{constructor(t,e){this.code=t,this.onEmpty=e,this.players=new Map,this.nextId=1,this.state="lobby",this.police=[],this.nextPoliceId=1,this.policeSpawnCd=0,this.pickups=Ze.pickups.map(n=>({...n,active:!0,respawnAt:0})),this.heists=Ze.heists.map(n=>({...n,active:!1,progress:0,readyAt:0,participants:new Set,emptyT:0})),this.tickN=0,this.city=new gd(Ze),this.timer=setInterval(()=>this.tick(),1e3/mc)}get connectedCount(){let t=0;for(const e of this.players.values())e.connected&&t++;return t}makePlayer(t,e,n,i){const r=Ze.spawns[(t-1)%Ze.spawns.length];return{id:t,ws:e,name:n,color:i,token:_d(),connected:!!e,discAt:e?0:ze(),host:!1,pos:[r[0],.2,r[1]],st:null,car:null,mode:0,hp:jf,armor:0,alive:!0,respawnAt:0,money:0,pending:0,kills:0,deaths:0,wanted:0,unseenT:0,heat:0,earned:0,up:Eu(),lastHurt:0,lastFire:{},lastRocket:0,lastMsg:0,msgCount:0}}addPlayer(t,e,n,i){if(this.players.size>=fa)return null;const r=this.makePlayer(this.nextId++,t,e,n);return i&&typeof i=="object"&&(r.money=Me(Math.floor(+i.money||0),0,1e7),r.up=ma(i.up),r.hp=Rn(r.up),r.armor=il(r.up)),r.host=this.players.size===0,this.players.set(r.id,r),this.sendJoined(r),this.note(`${r.name} a rejoint le salon`,r.id),this.broadcastLobby(),this.state==="game"&&this.send(r,{t:"start",spawn:r.pos}),r}restore(t,e,n){this.state=e==="game"?"game":"lobby";let i=0;for(const r of t){const[o,a,c,l,h,u,f,p,m,_,g,,,d,M]=r,v=this.makePlayer(o,null,a,c);Object.assign(v,{money:l,pending:h,kills:u,deaths:f,wanted:p,armor:_,earned:d|0,up:ma(M),migrated:!0,host:o===n}),v.hp=m>0?m:Rn(v.up),g||(v.alive=!1,v.hp=0,v.wanted=0,v.respawnAt=ze()+2e3),this.players.set(o,v),i=Math.max(i,o)}this.nextId=i+1}resume(t,e,n=0){for(const i of this.players.values())if(i.token===e||i.migrated&&i.id===n){if(i.migrated&&e&&(i.token=e,i.migrated=!1),i.ws&&i.ws!==t)try{i.ws.close(4e3,"remplacé")}catch{}return i.ws=t,i.connected=!0,i.discAt=0,[...this.players.values()].some(r=>r.host&&r.connected)||this.setHost(i),this.sendJoined(i,!0),this.note(`${i.name} est de retour`,i.id),this.broadcastLobby(),this.state==="game"&&this.send(i,{t:"start",spawn:i.pos,resume:!0}),i}return null}sendJoined(t,e=!1){this.send(t,{t:"joined",code:this.code,id:t.id,token:t.token,state:this.state,resumed:e,pickups:this.pickups.map(n=>[n.id,n.active?1:0]),stats:this.statsPayload()})}disconnect(t){this.players.has(t.id)&&(t.connected=!1,t.ws=null,t.discAt=ze(),this.note(`${t.name} s'est déconnecté (reconnexion possible)`),t.host&&this.migrateHost(t),this.broadcastLobby(),this.connectedCount===0&&(this.emptySince=ze()))}leave(t){if(this.players.has(t.id)){this.players.delete(t.id),this.note(`${t.name} a quitté le salon`),this.broadcast({t:"gone",id:t.id}),t.host&&this.migrateHost(t);for(const e of this.police)e.target===t.id&&(e.target=0);this.broadcastLobby(),this.players.size===0&&this.destroy()}}migrateHost(t){t.host=!1;const e=[...this.players.values()].find(n=>n.connected&&n!==t);e?this.setHost(e):t.host=this.players.has(t.id)}setHost(t){for(const e of this.players.values())e.host=!1;t.host=!0,this.note(`${t.name} est maintenant chef du salon`)}destroy(){clearInterval(this.timer),this.onEmpty(this.code)}send(t,e){t.ws&&t.ws.readyState===1&&t.ws.send(JSON.stringify(e))}broadcast(t,e=0){const n=JSON.stringify(t);for(const i of this.players.values())i.id!==e&&i.ws&&i.ws.readyState===1&&i.ws.send(n)}note(t,e=0){this.broadcast({t:"n",m:t},e)}broadcastLobby(){this.broadcast({t:"lobby",state:this.state,players:[...this.players.values()].map(t=>({id:t.id,name:t.name,color:t.color,host:t.host,on:t.connected}))})}statsPayload(){return[...this.players.values()].map(t=>[t.id,t.name,t.color,t.money,t.pending,t.kills,t.deaths,t.wanted,Math.round(t.hp),Math.round(t.armor),t.alive?1:0,t.host?1:0,t.connected?1:0,t.earned,t.up,Rn(t.up),tr(t.up)])}onMessage(t,e){switch(e.t){case"start":if(t.host&&this.state==="lobby"){this.state="game";for(const n of this.players.values())this.send(n,{t:"start",spawn:n.pos});this.broadcastLobby()}break;case"leave":this.leave(t);break;case"u":this.onState(t,e);break;case"c":{const n=String(e.m||"").replace(/[<>]/g,"").slice(0,140).trim();if(!n)return;const i=ze();if(i-t.lastMsg<400)return;t.lastMsg=i,this.broadcast({t:"c",id:t.id,n:t.name,col:t.color,m:n});break}case"f":this.onFire(t,e);break;case"ex":this.onExplosion(t,e);break;case"ram":this.onRam(t,e);break;case"pick":this.onPick(t,e);break;case"heist":this.onHeist(t,e);break;case"buy":this.onBuy(t,e.u|0);break;case"super":t.super=!!e.on;break;case"jack":this.onJack(t,e.id|0);break;case"rampd":this.onRamPed(t,e.id|0,+e.s||0);break;case"vd":{const n=this.players.get(e.o);n&&n.car&&this.send(n,{t:"vd",a:Me(+e.a||0,0,400),by:t.id});break}}}posOf(t){return t.pos}onState(t,e){if(!Array.isArray(e.p)||e.p.length<8)return;const n=e.p.map(Number);if(!n.some(i=>!Number.isFinite(i))){if(n[0]=Me(n[0],-de,de),n[2]=Me(n[2],-de,de),n[1]=Me(n[1],-5,200),t.st=n.map(pt),t.alive&&(t.pos=[n[0],n[1],n[2]]),t.mode=n[7]|0,Array.isArray(e.c)&&e.c.length>=9){const i=e.c.map(Number);i.every(Number.isFinite)&&i[0]>=0&&i[0]<nn.length&&(i[2]=Me(i[2],-de,de),i[4]=Me(i[4],-de,de),t.car=i.map(pt))}else t.car=null;Number.isFinite(+e.pass)?t.pass=+e.pass:t.pass=0}}targetPos(t){if(typeof t!="string")return null;const e=t[0],n=+t.slice(1);if(e==="p"){const i=this.players.get(n);return i&&i.alive?i.pos:null}if(e==="c"){const i=this.police.find(r=>r.id===n);return i?[i.x,1,i.z]:null}if(e==="v"){const i=this.players.get(n);return i&&i.car?[i.car[2],i.car[3],i.car[4]]:null}if(e==="t"){const i=this.city.traffic.find(r=>r.id===n);return i?[i.x,1,i.z]:null}if(e==="n"){const i=this.city.peds.find(r=>r.id===n);return i&&i.state!==2?[i.x,1,i.z]:null}return null}onFire(t,e){if(!t.alive||this.state!=="game")return;const n=se[e.w|0];if(!n||n.secret&&!t.super)return;const i=ze(),r=t.lastFire[n.id]||0;if(i-r<n.rate*1e3*.7||(t.lastFire[n.id]=i,n.projectile&&(t.lastRocket=i),this.broadcast({t:"f",id:t.id,w:e.w|0,o:e.o,e:e.e,r:n.projectile?1:0,s:t.super?1:0},t.id),(!n.melee||t.super)&&this.city.scare(t.pos[0],t.pos[2],n.melee?15:35),!Array.isArray(e.h)))return;let o=n.pellets;for(const a of e.h.slice(0,8)){if(!Array.isArray(a))continue;const[c,l,h]=a,u=Me(l|0,1,o);o-=u;const f=this.targetPos(c);if(!f||Math.hypot(f[0]-t.pos[0],f[2]-t.pos[2])>(n.melee?7:n.range*1.15+12))continue;let m=n.dmg*u*(h?Qf:1)*xo(t.up)*(n.melee&&t.super?Su:1);const _=n.melee?t.super?28:3:0,g=f[0]-t.pos[0],d=f[2]-t.pos[2],M=Math.hypot(g,d)||1,v=[pt(g/M*_),pt(_*(t.super?.45:.2)),pt(d/M*_)];if(c[0]==="p"){const x=this.players.get(+c.slice(1));x&&x!==t&&(this.damage(x,m,t,e.w|0),_&&x.alive&&this.send(x,{t:"kb",v}))}else if(c[0]==="c")this.damagePolice(+c.slice(1),m,t);else if(c[0]==="t")this.damageTraffic(+c.slice(1),m,t);else if(c[0]==="n")this.knockPed(+c.slice(1),t);else if(c[0]==="v"){const x=this.players.get(+c.slice(1));x&&this.send(x,{t:"vd",a:m,by:t.id,push:_?v:void 0})}if(o<=0)break}}onExplosion(t,e){if(!Array.isArray(e.p)||e.p.length<3)return;const n=e.p.map(Number);if(n.some(a=>!Number.isFinite(a)))return;const i=e.k==="c"?"c":"r";if(i==="r"){if(ze()-t.lastRocket>8e3||Math.hypot(n[0]-t.pos[0],n[2]-t.pos[2])>340)return}else if(!t.car||Math.hypot(n[0]-t.car[2],n[2]-t.car[4])>25)return;const r=i==="r"?8:7,o=i==="r"?140:90;this.broadcast({t:"ex",p:n.map(pt),k:i,by:t.id}),this.splash(n,r,o*(i==="r"?xo(t.up):1),i==="r"?t:null,ti.rocket)}splash(t,e,n,i,r){for(const o of this.players.values()){if(!o.alive)continue;const a=Math.hypot(o.pos[0]-t[0],o.pos[1]-t[1],o.pos[2]-t[2]);a<e&&this.damage(o,n*(1-a/e)*(o.mode===1?.6:1),i,r)}for(const o of[...this.police]){const a=Math.hypot(o.x-t[0],o.z-t[2]);a<e&&this.damagePolice(o.id,n*1.4*(1-a/e),i)}for(const o of[...this.city.traffic]){const a=Math.hypot(o.x-t[0],o.z-t[2]);a<e&&this.damageTraffic(o.id,n*1.5*(1-a/e),i)}for(const o of this.city.peds)o.state!==2&&Math.hypot(o.x-t[0],o.z-t[2])<e&&this.knockPed(o.id,i);this.city.scare(t[0],t[2],50)}onRam(t,e){const n=this.players.get(e.id|0);if(!n||n===t||!n.alive||!t.car)return;const i=Me(+e.s||0,0,80);i<7||Math.hypot(n.pos[0]-t.car[2],n.pos[2]-t.car[4])>9||this.damage(n,Math.min(140,i*2.6*xo(t.up)),t,-1)}onPick(t,e){const n=this.pickups.find(i=>i.id===(e.id|0));if(!(!n||!n.active||!t.alive)&&!(Math.hypot(n.x-t.pos[0],n.z-t.pos[2])>xu+2)){if(n.kind==="health"){if(t.hp>=Rn(t.up))return;t.hp=Math.min(Rn(t.up),t.hp+50)}else if(n.kind==="armor"){if(t.armor>=tr(t.up))return;t.armor=Math.min(tr(t.up),t.armor+50)}else this.earn(t,500);n.active=!1,n.respawnAt=ze()+3e4,this.broadcast({t:"pk",id:n.id,a:0,by:t.id,kind:n.kind}),this.sendStats()}}onHeist(t,e){const n=this.heists.find(i=>i.id===(e.id|0));if(!(!n||!t.alive||this.state!=="game")){if(Math.hypot(n.x-t.pos[0],n.z-t.pos[2])>vu+1.5){this.send(t,{t:"n",m:"Trop loin pour lancer le braquage"});return}if(!n.active){if(ze()<n.readyAt){this.send(t,{t:"n",m:`${n.name} : revenez dans ${Math.ceil((n.readyAt-ze())/1e3)} s`});return}n.active=!0,n.progress=0,n.emptyT=0,n.participants=new Set([t.id]),this.raiseWanted(t,Math.max(1,n.wanted-1)),this.broadcast({t:"h",id:n.id,s:"start",by:t.name})}}}damage(t,e,n,i){if(!t.alive||e<=0)return;t.super&&(e*=ed);let r=e;if(t.armor>0){const a=Math.min(t.armor,r*.7);t.armor-=a,r-=a}t.hp-=r,t.lastHurt=ze();const o=n&&n.pos?[pt(n.pos[0]),pt(n.pos[2])]:n&&n.from?n.from:null;this.send(t,{t:"dmg",a:Math.round(e),by:n?n.id:0,from:o}),n&&n!==t&&this.send(n,{t:"hit",k:t.hp<=0?1:0,a:Math.round(e)}),t.hp<=0&&this.kill(t,n,i)}kill(t,e,n){if(t.hp=0,t.alive=!1,t.deaths++,t.respawnAt=ze()+Kf*1e3,e&&e!==t&&e.kills!==void 0&&e.kills++,t.pending>0){const i=Math.floor(t.pending/2);this.send(t,{t:"n",m:`Vous avez perdu la moitié du butin (${t.pending-i} $)`}),this.earn(t,i),t.pending=0}t.wanted=0,this.broadcast({t:"k",a:e?e.name||"Police":null,ac:e?e.color:null,v:t.name,vc:t.color,vid:t.id,w:n}),this.sendStats()}respawn(t){const e=Ze.spawns[Math.random()*Ze.spawns.length|0];t.hp=Rn(t.up),t.armor=il(t.up),t.alive=!0,t.pos=[e[0]+(Math.random()-.5)*3,.2,e[1]],this.send(t,{t:"rs",p:t.pos}),this.sendStats()}raiseWanted(t,e){const n=t.wanted;t.wanted=Me(Math.max(t.wanted,e),0,tl),t.unseenT=0,t.wanted!==n&&this.sendStats()}damagePolice(t,e,n){const i=this.police.find(r=>r.id===t);i&&(i.hp-=e,n&&(this.raiseWanted(n,2),this.send(n,{t:"hit",k:i.hp<=0?1:0})),i.hp<=0&&(this.police.splice(this.police.indexOf(i),1),this.broadcast({t:"ex",p:[pt(i.x),.8,pt(i.z)],k:"c",by:0}),n&&this.raiseWanted(n,Math.min(tl,n.wanted+1)),this.policeSpawnCd=3))}spawnPolice(t){const{roads:e}=Ze,n=t.pos;for(let i=0;i<30;i++){const r=Math.random()*e.length|0,o=Math.random()*e.length|0,a=e[r],c=e[o],l=Math.hypot(a-n[0],c-n[2]);if(!(l<90||l>220)){this.police.push({id:this.nextPoliceId++,x:a,z:c,yaw:Math.atan2(n[0]-a,n[2]-c),speed:0,hp:td,target:t.id,wi:r,wj:o,wx:a,wz:c,shootCd:2,lastI:-1,lastJ:-1});return}}}updatePolice(t){const e=[...this.players.values()].filter(o=>o.connected||o.wanted>0);let n=0;for(const o of e)o.alive&&o.wanted>0&&(n+=o.wanted);n=Math.min(n,10),this.policeSpawnCd-=t;const i=e.filter(o=>o.alive&&o.wanted>0);for(const o of this.police){const a=this.players.get(o.target);if(!a||!a.alive||a.wanted===0){o.target=0;const c=i.filter(l=>this.police.filter(h=>h.target===l.id).length<l.wanted);c.length&&(c.sort((l,h)=>Math.hypot(l.pos[0]-o.x,l.pos[2]-o.z)-Math.hypot(h.pos[0]-o.x,h.pos[2]-o.z)),o.target=c[0].id)}}for(let o=this.police.length-1;o>=0;o--){const a=this.police[o];a.target?a.idle=0:(a.idle=(a.idle||0)+t,a.idle>4&&this.police.splice(o,1))}if(this.police.length<n&&this.policeSpawnCd<=0){const o=i.filter(a=>this.police.filter(c=>c.target===a.id).length<a.wanted);o.length&&(this.spawnPolice(o[Math.random()*o.length|0]),this.policeSpawnCd=2.5)}const{roads:r}=Ze;for(const o of this.police){const a=this.players.get(o.target);let c,l,h=0;if(a){const m=a.pos,_=Math.hypot(m[0]-o.x,m[2]-o.z),g=rd(Ze,o.x,o.z,m[0],m[2]);if(g&&_<60)c=m[0],l=m[2],h=_<10?0:Math.min(30,_*.9),o.wi=-1;else{if(o.wi<0&&(o.wi=nl(Ze,o.x),o.wj=nl(Ze,o.z),o.wx=r[o.wi],o.wz=r[o.wj]),Math.hypot(o.wx-o.x,o.wz-o.z)<7){const d=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,A])=>[o.wi+x,o.wj+A]).filter(([x,A])=>x>=0&&A>=0&&x<r.length&&A<r.length);let M=null,v=1/0;for(const[x,A]of d){let E=Math.hypot(r[x]-m[0],r[A]-m[2]);x===o.lastI&&A===o.lastJ&&(E+=40),E<v&&(v=E,M=[x,A])}o.lastI=o.wi,o.lastJ=o.wj,o.wi=M[0],o.wj=M[1],o.wx=r[o.wi],o.wz=r[o.wj]}c=o.wx,l=o.wz,h=32}if(o.shootCd-=t,g&&_<38&&a.alive&&o.shootCd<=0){o.shootCd=1.1+Math.random()*.6;const d=a.mode===1&&a.car,M=Math.random()<(d?.35:.42);this.broadcast({t:"f",id:-o.id,w:ti.pistol,o:[pt(o.x),1.4,pt(o.z)],e:[pt(m[0]+(M?0:(Math.random()-.5)*4)),pt(m[1]+1.2),pt(m[2]+(M?0:(Math.random()-.5)*4))]}),M&&(d?this.send(a,{t:"vd",a:22,by:0}):this.damage(a,7,{name:"Police",color:"#2c5aa0",id:0,from:[pt(o.x),pt(o.z)]},ti.pistol))}(g&&_<85||_<30)&&(a.seenByPolice=!0)}else c=o.x+Math.sin(o.yaw)*10,l=o.z+Math.cos(o.yaw)*10,h=10;let f=Math.atan2(c-o.x,l-o.z)-o.yaw;for(;f>Math.PI;)f-=Math.PI*2;for(;f<-Math.PI;)f+=Math.PI*2;o.yaw+=Me(f,-2.4*t,2.4*t),Math.abs(f)>1.2&&(h=Math.min(h,9)),o.speed+=Me(h-o.speed,-30*t,16*t),o.x+=Math.sin(o.yaw)*o.speed*t,o.z+=Math.cos(o.yaw)*o.speed*t;const p={x:o.x,z:o.z};Jn(Ze,p,1.6)&&(o.speed*=.6),o.x=p.x,o.z=p.z}for(let o=0;o<this.police.length;o++)for(let a=o+1;a<this.police.length;a++){const c=this.police[o],l=this.police[a],h=l.x-c.x,u=l.z-c.z,f=Math.hypot(h,u);if(f<4&&f>.01){const p=(4-f)/2/f;c.x-=h*p,c.z-=u*p,l.x+=h*p,l.z+=u*p}}}updateWanted(t){for(const e of this.players.values()){if(e.wanted<=0){e.seenByPolice=!1;continue}e.seenByPolice?e.unseenT=0:e.unseenT+=t,e.seenByPolice=!1;const n=(10+e.wanted*3)*fd(e.up);e.unseenT>=n&&(e.wanted=0,e.unseenT=0,e.pending>0?(this.send(e,{t:"n",m:`Police semée ! Butin encaissé : ${e.pending} $`,big:1}),this.earn(e,e.pending),e.pending=0):this.send(e,{t:"n",m:"Police semée !",big:1}),this.sendStats())}}updateHeists(t){for(const e of this.heists){if(!e.active)continue;let n=0;for(const i of this.players.values())i.alive&&Math.hypot(e.x-i.pos[0],e.z-i.pos[2])<12&&(n++,e.participants.add(i.id));if(n?(e.progress+=t*(1+.25*(n-1)),e.emptyT=0):e.emptyT+=t,e.emptyT>15){e.active=!1,e.readyAt=ze()+2e4,this.broadcast({t:"h",id:e.id,s:"fail"});continue}if(e.progress>=e.duration){e.active=!1,e.readyAt=ze()+e.cooldown*1e3;const i=[...e.participants].map(o=>this.players.get(o)).filter(Boolean),r=Math.floor(e.reward/Math.max(1,i.length));for(const o of i)o.pending+=r,this.raiseWanted(o,e.wanted);this.broadcast({t:"h",id:e.id,s:"done",crew:i.map(o=>o.name),share:r}),this.sendStats()}}}sendStats(){this.broadcast({t:"st",s:this.statsPayload()})}earn(t,e){t.money+=e,t.earned+=e}onBuy(t,e){if(!kn[e])return;const n=t.up[e];if(n>=ss)return;const i=Tu(n);if(t.money<i){this.send(t,{t:"n",m:`Pas assez d'argent (${i} $ nécessaires)`});return}t.money-=i,t.up[e]++,kn[e].id==="health"&&t.alive&&(t.hp=Math.min(Rn(t.up),t.hp+20)),kn[e].id==="armor"&&t.alive&&(t.armor=Math.min(tr(t.up),t.armor+20)),this.send(t,{t:"bought",u:e,l:t.up[e]}),this.sendStats()}damageTraffic(t,e,n){const i=this.city.traffic.find(r=>r.id===t);i&&(i.hp-=e,i.cruise=18,n&&this.send(n,{t:"hit",k:i.hp<=0?1:0,a:Math.round(e)}),i.hp<=0&&(this.city.removeTraffic(t),this.broadcast({t:"ex",p:[pt(i.x),.8,pt(i.z)],k:"c",by:0}),this.splash([i.x,.8,i.z],6,70,null,ti.rocket)))}knockPed(t,e){this.city.knockPed(t)&&e&&e.id&&(this.send(e,{t:"hit",k:1,a:0}),this.raiseWanted(e,1))}onRamPed(t,e,n){const i=this.city.peds.find(r=>r.id===e);!i||!t.car||n<6||Math.hypot(i.x-t.car[2],i.z-t.car[4])>8||this.knockPed(e,t)}onJack(t,e){const n=this.city.traffic.find(i=>i.id===e);!n||!t.alive||Math.hypot(n.x-t.pos[0],n.z-t.pos[2])>6||(this.city.removeTraffic(e),this.send(t,{t:"jacked",v:n.type,c:n.color,x:pt(n.x),z:pt(n.z),yaw:pt(n.yaw),hp:n.hp/wu}),this.city.scare(n.x,n.z,20))}tick(){this.tickN++;const t=ze();for(const c of[...this.players.values()])!c.connected&&t-c.discAt>Jf&&this.leave(c);if(!this.players.size||this.state!=="game")return;for(const c of this.players.values())!c.alive&&t>=c.respawnAt&&this.respawn(c);for(const c of this.pickups)!c.active&&t>=c.respawnAt&&(c.active=!0,this.broadcast({t:"pk",id:c.id,a:1}));this.updateHeists(bs),this.updatePolice(bs),this.updateWanted(bs);for(const c of this.players.values()){const l=dd(c.up);l&&c.alive&&t-c.lastHurt>6e3&&c.hp<Rn(c.up)&&(c.hp=Math.min(Rn(c.up),c.hp+l*bs))}const e=[...this.players.values()].filter(c=>c.connected),n=[];for(const c of e)n.push({x:c.pos[0],z:c.pos[2]}),c.car&&n.push({x:c.car[2],z:c.car[4]});for(const c of this.police)n.push(c);this.city.update(bs,e.map(c=>c.pos),n);const i=[];for(const c of this.players.values())!c.st||!c.connected||i.push([c.id,c.st,c.car,c.alive?1:0,c.pass||0]);const r=this.police.map(c=>[c.id,pt(c.x),pt(c.z),pt(c.yaw),pt(c.speed),c.target]),o=this.heists.filter(c=>c.active).map(c=>[c.id,pt(c.progress/c.duration)]),a=this.city.snapshot();this.broadcast({t:"s",T:t,P:i,C:r,H:o,R:a.R,N:a.N}),this.tickN%20===0&&this.sendStats()}}const ll=s=>String(s||"").replace(/[<>"]/g,"").trim().slice(0,16)||"Joueur",hl=s=>/^#[0-9a-fA-F]{6}$/.test(s)?s:Kr[0],vd=s=>typeof s=="string"&&s.length===_u&&[...s].every(t=>da.includes(t));function Cu(s=()=>!1){let t;do t=Array.from({length:_u},()=>da[Math.random()*da.length|0]).join("");while(s(t));return t}function xd({allowCode:s=!1,log:t=()=>{}}={}){const e=new Map;function n(r){let o=null,a=null;const c=(l,h)=>r.send(JSON.stringify({t:"err",m:l,code:h}));return{message(l){if(!(!l||typeof l.t!="string")){if(o&&a){o.onMessage(a,l),l.t==="leave"&&(o=null,a=null);return}if(l.t==="create"){const h=s&&vd(l.code)&&!e.has(l.code)?l.code:Cu(u=>e.has(u));o=new cl(h,u=>e.delete(u)),e.set(h,o),a=o.addPlayer(r,ll(l.name),hl(l.color),l.profile),t(`[salon ${h}] créé par ${a.name}`)}else if(l.t==="join"){const h=String(l.code||"").toUpperCase().trim(),u=e.get(h);if(!u)return c(`Code de salon inconnu : « ${h} »`,"unknown");if(u.players.size>=fa)return c(`Le salon ${h} est plein (${fa} joueurs maximum)`,"full");o=u,a=u.addPlayer(r,ll(l.name),hl(l.color),l.profile)}else if(l.t==="resume"){const h=e.get(String(l.code||"").toUpperCase()),u=h&&h.resume(r,String(l.token||""),l.id|0);if(!u)return c("Impossible de reprendre la partie (salon fermé ou délai dépassé)","resume");o=h,a=u}}},close(){o&&a&&a.ws===r&&o.disconnect(a)}}}function i(r,o,a,c){const l=new cl(r,h=>e.delete(h));return l.restore(o,a,c),e.set(r,l),l}return{rooms:e,connect:n,restoreRoom:i}}const Mo="citelibre-session",ul="citelibre-v1-",fl=new URLSearchParams(location.search).get("peerhost");function dl(){if(!fl)return{debug:0};const[s,t]=fl.split(":");return{host:s,port:+(t||9e3),path:"/",secure:location.protocol==="https:",debug:0}}class yd{constructor(){this.ws=null,this.handlers={},this.session=JSON.parse(sessionStorage.getItem(Mo)||"null"),this.wantConnected=!1,this.retries=0,this.onStatus=()=>{},this.peer=null,this.conn=null,this.hub=null,this.local=null,this.isHost=!1,this.myId=0,this.lobby=[],this.stats=[],this.roomState="lobby",this.deadRunner=0}on(t,e){var n;return((n=this.handlers)[t]||(n[t]=[])).push(e),()=>{this.handlers[t]=this.handlers[t].filter(i=>i!==e)}}get url(){return`${location.protocol==="https:"?"wss":"ws"}://${location.host}/ws`}saveSession(t,e,n){this.session={code:t,token:e,id:n},sessionStorage.setItem(Mo,JSON.stringify(this.session))}clearSession(){this.session=null,sessionStorage.removeItem(Mo)}dispatch(t){if(!(!t||typeof t.t!="string")&&(t.t==="joined"&&(this.myId=t.id,this.roomState=t.state,this.saveSession(t.code,t.token,t.id),t.stats&&(this.stats=t.stats)),t.t==="lobby"&&(this.lobby=t.players,this.roomState=t.state),t.t==="st"&&(this.stats=t.s),t.t!=="hb")){if(t.t==="hostleft"){this.deadRunner=t.id,this.dropHost();return}for(const e of this.handlers[t.t]||[])e(t)}}connect(t){return this.wantConnected=!0,this.p2pConnect(t)}wsConnect(t){return new Promise((e,n)=>{const i=new WebSocket(this.url);this.ws=i;let r=!1;i.onopen=()=>{r=!0,this.retries=0,i.send(JSON.stringify(t)),this.onStatus("open"),e()},i.onmessage=o=>{let a;try{a=JSON.parse(o.data)}catch{return}this.dispatch(a)},i.onclose=()=>{if(this.ws===i){if(this.ws=null,!r&&this.retries===0&&t.t!=="resume"){n(new Error("Serveur injoignable"));return}this.wantConnected&&this.session?this.scheduleReconnect():r||n(new Error("Serveur injoignable"))}},i.onerror=()=>{}})}scheduleReconnect(t=25,e){if(this.retries++,this.retries>t){this.onStatus("failed");return}this.onStatus("reconnecting",this.retries,e),setTimeout(()=>{!this.wantConnected||!this.session||this.isHost||this.connect({t:"resume",code:this.session.code,token:this.session.token,id:this.session.id}).catch(()=>{})},1500)}openPeer(t){return new Promise((e,n)=>{const i=t?new jr(t,dl()):new jr(dl());let r=!1;const o=setTimeout(()=>{r||(r=!0,i.destroy(),n(new Error("timeout")))},12e3);i.on("open",()=>{r||(r=!0,clearTimeout(o),e(i))}),i.on("error",a=>{r||(r=!0,clearTimeout(o),i.destroy(),n(a))})})}async becomeHost(t){const e=await this.openPeer(ul+t);this.peer=e,this.isHost=!0,this.hub=xd({allowCode:!0});const n={readyState:1,send:i=>queueMicrotask(()=>this.dispatch(JSON.parse(i))),close(){}};this.local=this.hub.connect(n),e.on("connection",i=>{const r={get readyState(){return i.open?1:0},send:a=>{try{i.send(a)}catch{}},close:()=>i.close()},o=this.hub.connect(r);i.on("data",a=>{let c;try{c=typeof a=="string"?JSON.parse(a):a}catch{return}o.message(c)}),i.on("close",()=>o.close()),i.on("error",()=>o.close())}),e.on("disconnected",()=>{!e.destroyed&&this.isHost&&e.reconnect()}),clearInterval(this.hbTimer),this.hbTimer=setInterval(()=>{if(!this.isHost||!this.hub)return clearInterval(this.hbTimer);for(const i of this.hub.rooms.values())i.broadcast({t:"hb"})},2e3),e.on("error",()=>{}),this.retries=0,this.onStatus("open")}async p2pConnect(t){if(t.t==="create")for(let e=0;;e++){const n=Cu();try{await this.becomeHost(n),this.local.message({...t,code:n});return}catch(i){if(i.type!=="unavailable-id"||e>4)throw new Error("Connexion pair-à-pair impossible")}}return this.p2pJoin(t)}p2pJoin(t){const e=String(t.code||"").toUpperCase();return new Promise((n,i)=>{let r=!1,o=()=>{};const a=(l,h)=>{r||(r=!0,o(),t.t==="join"?(this.wantConnected=!1,h&&this.dispatch({t:"err",code:"unknown",m:`Code de salon inconnu : « ${e} »`}),i(l)):(i(l),this.wantConnected&&this.session&&this.scheduleReconnect(40,"Reprise du salon…")))},c=l=>{const h=l.connect(ul+e,{reliable:!0}),u=p=>{p&&p.type==="peer-unavailable"&&a(p,!0)};l.on("error",u),o=()=>l.off("error",u);const f=setTimeout(()=>a(new Error("timeout"),!0),12e3);h.on("open",()=>{if(r){h.close();return}if(r=!0,clearTimeout(f),l.off("error",u),this.conn&&this.conn!==h){const p=this.conn;this.conn=null,p.close()}this.conn=h,this.retries=0,this.lastRecv=performance.now(),clearInterval(this.watchdog),this.watchdog=setInterval(()=>{this.conn===h&&performance.now()-this.lastRecv>8e3&&this.dropHost()},2e3),h.send(JSON.stringify(t)),this.onStatus("open"),n()}),h.on("data",p=>{if(this.conn!==h)return;this.lastRecv=performance.now();let m;try{m=typeof p=="string"?JSON.parse(p):p}catch{return}this.dispatch(m)}),h.on("close",()=>{this.conn===h&&(this.conn=null,this.onHostLost())})};this.peer&&!this.peer.destroyed&&!this.peer.disconnected&&!this.isHost?c(this.peer):this.openPeer().then(l=>{this.peer=l,c(l)},l=>a(l,!1))})}dropHost(){const t=this.conn;if(t){this.conn=null,clearInterval(this.watchdog);try{t.close()}catch{}this.onHostLost()}}onHostLost(){if(!this.wantConnected||!this.session)return;const t=this.deadRunner||(this.lobby.find(i=>i.host)||{}).id,e=this.lobby.filter(i=>i.on&&i.id!==t).map(i=>i.id).sort((i,r)=>i-r),n=this.session.code;if(e[0]===this.myId){this.onStatus("reconnecting",1,"Le chef est parti : vous reprenez le salon…");let i=0;const r=async()=>{if(this.wantConnected)try{this.peer&&(this.peer.destroy(),this.peer=null),await this.becomeHost(n);const o=this.stats.filter(a=>a[0]!==this.deadRunner);this.hub.restoreRoom(n,o,this.roomState,this.myId),this.local.message({t:"resume",code:n,token:this.session.token,id:this.myId})}catch{if(++i>30){this.onStatus("failed");return}setTimeout(r,2e3)}};r()}else this.retries=0,this.scheduleReconnect(40,"Le chef est parti : migration du salon…")}send(t){{this.isHost?this.local&&this.local.message(t):this.conn&&this.conn.open&&this.conn.send(JSON.stringify(t));return}}get open(){return this.isHost||!!(this.conn&&this.conn.open)}leave(){this.wantConnected=!1;{if(this.isHost&&this.hub)for(const n of this.hub.rooms.values())n.broadcast({t:"hostleft",id:this.myId}),clearInterval(n.timer);else this.send({t:"leave"});const t=this.peer,e=this.conn;this.peer=null,this.conn=null,this.hub=null,this.local=null,this.isHost=!1,setTimeout(()=>{e&&e.close(),t&&t.destroy()},300),this.clearSession();return}}}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const gc="170",Md=0,pl=1,Sd=2,_c=1,Au=2,On=3,ci=0,We=1,cn=2,ri=0,rs=1,ga=2,ml=3,gl=4,bd=5,yi=100,Td=101,Ed=102,wd=103,Cd=104,Ad=200,Rd=201,Pd=202,Ld=203,_a=204,va=205,Id=206,Dd=207,Ud=208,Nd=209,Od=210,Fd=211,kd=212,zd=213,Bd=214,xa=0,ya=1,Ma=2,cs=3,Sa=4,ba=5,Ta=6,Ea=7,vc=0,Vd=1,Hd=2,oi=0,Gd=1,Wd=2,Xd=3,Ru=4,$d=5,qd=6,Yd=7,Pu=300,ls=301,hs=302,wa=303,Ca=304,co=306,Zr=1e3,bi=1001,Aa=1002,sn=1003,jd=1004,er=1005,Tn=1006,So=1007,Ti=1008,Vn=1009,Lu=1010,Iu=1011,qs=1012,xc=1013,Ci=1014,En=1015,js=1016,yc=1017,Mc=1018,us=1020,Du=35902,Uu=1021,Nu=1022,yn=1023,Ou=1024,Fu=1025,os=1026,fs=1027,Sc=1028,bc=1029,ku=1030,Tc=1031,Ec=1033,Vr=33776,Hr=33777,Gr=33778,Wr=33779,Ra=35840,Pa=35841,La=35842,Ia=35843,Da=36196,Ua=37492,Na=37496,Oa=37808,Fa=37809,ka=37810,za=37811,Ba=37812,Va=37813,Ha=37814,Ga=37815,Wa=37816,Xa=37817,$a=37818,qa=37819,Ya=37820,ja=37821,Xr=36492,Ka=36494,Ja=36495,zu=36283,Za=36284,Qa=36285,tc=36286,Kd=3200,Jd=3201,Bu=0,Zd=1,Zn="",Oe="srgb",ms="srgb-linear",lo="linear",re="srgb",Ni=7680,_l=519,Qd=512,tp=513,ep=514,Vu=515,np=516,ip=517,sp=518,rp=519,ec=35044,vl="300 es",Fn=2e3,Qr=2001;class gs{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const i=this._listeners[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,t);t.target=null}}}const Ie=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let xl=1234567;const Bs=Math.PI/180,ds=180/Math.PI;function zn(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ie[s&255]+Ie[s>>8&255]+Ie[s>>16&255]+Ie[s>>24&255]+"-"+Ie[t&255]+Ie[t>>8&255]+"-"+Ie[t>>16&15|64]+Ie[t>>24&255]+"-"+Ie[e&63|128]+Ie[e>>8&255]+"-"+Ie[e>>16&255]+Ie[e>>24&255]+Ie[n&255]+Ie[n>>8&255]+Ie[n>>16&255]+Ie[n>>24&255]).toLowerCase()}function Ge(s,t,e){return Math.max(t,Math.min(e,s))}function wc(s,t){return(s%t+t)%t}function op(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function ap(s,t,e){return s!==t?(e-s)/(t-s):0}function Vs(s,t,e){return(1-e)*s+e*t}function cp(s,t,e,n){return Vs(s,t,1-Math.exp(-e*n))}function lp(s,t=1){return t-Math.abs(wc(s,t*2)-t)}function hp(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function up(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function fp(s,t){return s+Math.floor(Math.random()*(t-s+1))}function dp(s,t){return s+Math.random()*(t-s)}function pp(s){return s*(.5-Math.random())}function mp(s){s!==void 0&&(xl=s);let t=xl+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function gp(s){return s*Bs}function _p(s){return s*ds}function vp(s){return(s&s-1)===0&&s!==0}function xp(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function yp(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Mp(s,t,e,n,i){const r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+n)/2),h=o((t+n)/2),u=r((t-n)/2),f=o((t-n)/2),p=r((n-t)/2),m=o((n-t)/2);switch(i){case"XYX":s.set(a*h,c*u,c*f,a*l);break;case"YZY":s.set(c*f,a*h,c*u,a*l);break;case"ZXZ":s.set(c*u,c*f,a*h,a*l);break;case"XZX":s.set(a*h,c*m,c*p,a*l);break;case"YXY":s.set(c*p,a*h,c*m,a*l);break;case"ZYZ":s.set(c*m,c*p,a*h,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function xn(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function ne(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const Sp={DEG2RAD:Bs,RAD2DEG:ds,generateUUID:zn,clamp:Ge,euclideanModulo:wc,mapLinear:op,inverseLerp:ap,lerp:Vs,damp:cp,pingpong:lp,smoothstep:hp,smootherstep:up,randInt:fp,randFloat:dp,randFloatSpread:pp,seededRandom:mp,degToRad:gp,radToDeg:_p,isPowerOfTwo:vp,ceilPowerOfTwo:xp,floorPowerOfTwo:yp,setQuaternionFromProperEuler:Mp,normalize:ne,denormalize:xn};class Ft{constructor(t=0,e=0){Ft.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ge(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*i+t.x,this.y=r*i+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Vt{constructor(t,e,n,i,r,o,a,c,l){Vt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,c,l)}set(t,e,n,i,r,o,a,c,l){const h=this.elements;return h[0]=t,h[1]=i,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],p=n[5],m=n[8],_=i[0],g=i[3],d=i[6],M=i[1],v=i[4],x=i[7],A=i[2],E=i[5],w=i[8];return r[0]=o*_+a*M+c*A,r[3]=o*g+a*v+c*E,r[6]=o*d+a*x+c*w,r[1]=l*_+h*M+u*A,r[4]=l*g+h*v+u*E,r[7]=l*d+h*x+u*w,r[2]=f*_+p*M+m*A,r[5]=f*g+p*v+m*E,r[8]=f*d+p*x+m*w,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-n*r*h+n*a*c+i*r*l-i*o*c}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=h*o-a*l,f=a*c-h*r,p=l*r-o*c,m=e*u+n*f+i*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/m;return t[0]=u*_,t[1]=(i*l-h*n)*_,t[2]=(a*n-i*o)*_,t[3]=f*_,t[4]=(h*e-i*c)*_,t[5]=(i*r-a*e)*_,t[6]=p*_,t[7]=(n*c-l*e)*_,t[8]=(o*e-n*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-i*l,i*c,-i*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(bo.makeScale(t,e)),this}rotate(t){return this.premultiply(bo.makeRotation(-t)),this}translate(t,e){return this.premultiply(bo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const bo=new Vt;function Hu(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function to(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function bp(){const s=to("canvas");return s.style.display="block",s}const yl={};function ks(s){s in yl||(yl[s]=!0,console.warn(s))}function Tp(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Ep(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function wp(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Kt={enabled:!0,workingColorSpace:ms,spaces:{},convert:function(s,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===re&&(s.r=Bn(s.r),s.g=Bn(s.g),s.b=Bn(s.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(s.applyMatrix3(this.spaces[t].toXYZ),s.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===re&&(s.r=as(s.r),s.g=as(s.g),s.b=as(s.b))),s},fromWorkingColorSpace:function(s,t){return this.convert(s,this.workingColorSpace,t)},toWorkingColorSpace:function(s,t){return this.convert(s,t,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Zn?lo:this.spaces[s].transfer},getLuminanceCoefficients:function(s,t=this.workingColorSpace){return s.fromArray(this.spaces[t].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,t,e){return s.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}};function Bn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function as(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}const Ml=[.64,.33,.3,.6,.15,.06],Sl=[.2126,.7152,.0722],bl=[.3127,.329],Tl=new Vt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),El=new Vt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Kt.define({[ms]:{primaries:Ml,whitePoint:bl,transfer:lo,toXYZ:Tl,fromXYZ:El,luminanceCoefficients:Sl,workingColorSpaceConfig:{unpackColorSpace:Oe},outputColorSpaceConfig:{drawingBufferColorSpace:Oe}},[Oe]:{primaries:Ml,whitePoint:bl,transfer:re,toXYZ:Tl,fromXYZ:El,luminanceCoefficients:Sl,outputColorSpaceConfig:{drawingBufferColorSpace:Oe}}});let Oi;class Cp{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Oi===void 0&&(Oi=to("canvas")),Oi.width=t.width,Oi.height=t.height;const n=Oi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Oi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=to("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=Bn(r[o]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Bn(e[n]/255)*255):e[n]=Bn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Ap=0;class Gu{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Ap++}),this.uuid=zn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?r.push(To(i[o].image)):r.push(To(i[o]))}else r=To(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function To(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Cp.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Rp=0;class Fe extends gs{constructor(t=Fe.DEFAULT_IMAGE,e=Fe.DEFAULT_MAPPING,n=bi,i=bi,r=Tn,o=Ti,a=yn,c=Vn,l=Fe.DEFAULT_ANISOTROPY,h=Zn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Rp++}),this.uuid=zn(),this.name="",this.source=new Gu(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Ft(0,0),this.repeat=new Ft(1,1),this.center=new Ft(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Vt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Pu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Zr:t.x=t.x-Math.floor(t.x);break;case bi:t.x=t.x<0?0:1;break;case Aa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Zr:t.y=t.y-Math.floor(t.y);break;case bi:t.y=t.y<0?0:1;break;case Aa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Fe.DEFAULT_IMAGE=null;Fe.DEFAULT_MAPPING=Pu;Fe.DEFAULT_ANISOTROPY=1;class oe{constructor(t=0,e=0,n=0,i=1){oe.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*i+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*i+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*i+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*i+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const c=t.elements,l=c[0],h=c[4],u=c[8],f=c[1],p=c[5],m=c[9],_=c[2],g=c[6],d=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-_)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+_)<.1&&Math.abs(m+g)<.1&&Math.abs(l+p+d-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const v=(l+1)/2,x=(p+1)/2,A=(d+1)/2,E=(h+f)/4,w=(u+_)/4,R=(m+g)/4;return v>x&&v>A?v<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(v),i=E/n,r=w/n):x>A?x<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(x),n=E/i,r=R/i):A<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(A),n=w/r,i=R/r),this.set(n,i,r,e),this}let M=Math.sqrt((g-m)*(g-m)+(u-_)*(u-_)+(f-h)*(f-h));return Math.abs(M)<.001&&(M=1),this.x=(g-m)/M,this.y=(u-_)/M,this.z=(f-h)/M,this.w=Math.acos((l+p+d-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Pp extends gs{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new oe(0,0,t,e),this.scissorTest=!1,this.viewport=new oe(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Tn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Fe(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,i=t.textures.length;n<i;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new Gu(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ai extends Pp{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Wu extends Fe{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=sn,this.minFilter=sn,this.wrapR=bi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Lp extends Fe{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=sn,this.minFilter=sn,this.wrapR=bi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class _s{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,o,a){let c=n[i+0],l=n[i+1],h=n[i+2],u=n[i+3];const f=r[o+0],p=r[o+1],m=r[o+2],_=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=f,t[e+1]=p,t[e+2]=m,t[e+3]=_;return}if(u!==_||c!==f||l!==p||h!==m){let g=1-a;const d=c*f+l*p+h*m+u*_,M=d>=0?1:-1,v=1-d*d;if(v>Number.EPSILON){const A=Math.sqrt(v),E=Math.atan2(A,d*M);g=Math.sin(g*E)/A,a=Math.sin(a*E)/A}const x=a*M;if(c=c*g+f*x,l=l*g+p*x,h=h*g+m*x,u=u*g+_*x,g===1-a){const A=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=A,l*=A,h*=A,u*=A}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,o){const a=n[i],c=n[i+1],l=n[i+2],h=n[i+3],u=r[o],f=r[o+1],p=r[o+2],m=r[o+3];return t[e]=a*m+h*u+c*p-l*f,t[e+1]=c*m+h*f+l*u-a*p,t[e+2]=l*m+h*p+a*f-c*u,t[e+3]=h*m-a*u-c*f-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(i/2),u=a(r/2),f=c(n/2),p=c(i/2),m=c(r/2);switch(o){case"XYZ":this._x=f*h*u+l*p*m,this._y=l*p*u-f*h*m,this._z=l*h*m+f*p*u,this._w=l*h*u-f*p*m;break;case"YXZ":this._x=f*h*u+l*p*m,this._y=l*p*u-f*h*m,this._z=l*h*m-f*p*u,this._w=l*h*u+f*p*m;break;case"ZXY":this._x=f*h*u-l*p*m,this._y=l*p*u+f*h*m,this._z=l*h*m+f*p*u,this._w=l*h*u-f*p*m;break;case"ZYX":this._x=f*h*u-l*p*m,this._y=l*p*u+f*h*m,this._z=l*h*m-f*p*u,this._w=l*h*u+f*p*m;break;case"YZX":this._x=f*h*u+l*p*m,this._y=l*p*u+f*h*m,this._z=l*h*m-f*p*u,this._w=l*h*u-f*p*m;break;case"XZY":this._x=f*h*u-l*p*m,this._y=l*p*u-f*h*m,this._z=l*h*m+f*p*u,this._w=l*h*u+f*p*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){const p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-c)*p,this._y=(r-l)*p,this._z=(o-i)*p}else if(n>a&&n>u){const p=2*Math.sqrt(1+n-a-u);this._w=(h-c)/p,this._x=.25*p,this._y=(i+o)/p,this._z=(r+l)/p}else if(a>u){const p=2*Math.sqrt(1+a-n-u);this._w=(r-l)/p,this._x=(i+o)/p,this._y=.25*p,this._z=(c+h)/p}else{const p=2*Math.sqrt(1+u-n-a);this._w=(o-i)/p,this._x=(r+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ge(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+o*a+i*l-r*c,this._y=i*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-i*a,this._w=o*h-n*a-i*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,r=this._z,o=this._w;let a=o*t._w+n*t._x+i*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=i,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const p=1-e;return this._w=p*o+e*this._w,this._x=p*n+e*this._x,this._y=p*i+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-e)*h)/l,f=Math.sin(e*h)/l;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class L{constructor(t=0,e=0,n=0){L.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(wl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(wl.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*i-a*n),h=2*(a*e-r*i),u=2*(r*n-o*e);return this.x=e+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=i+c*u+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=i*c-r*a,this.y=r*o-n*c,this.z=n*a-i*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Eo.copy(this).projectOnVector(t),this.sub(Eo)}reflect(t){return this.sub(Eo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ge(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Eo=new L,wl=new _s;class wn{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(gn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(gn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=gn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,gn):gn.fromBufferAttribute(r,o),gn.applyMatrix4(t.matrixWorld),this.expandByPoint(gn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),nr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),nr.copy(n.boundingBox)),nr.applyMatrix4(t.matrixWorld),this.union(nr)}const i=t.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,gn),gn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ts),ir.subVectors(this.max,Ts),Fi.subVectors(t.a,Ts),ki.subVectors(t.b,Ts),zi.subVectors(t.c,Ts),Xn.subVectors(ki,Fi),$n.subVectors(zi,ki),ui.subVectors(Fi,zi);let e=[0,-Xn.z,Xn.y,0,-$n.z,$n.y,0,-ui.z,ui.y,Xn.z,0,-Xn.x,$n.z,0,-$n.x,ui.z,0,-ui.x,-Xn.y,Xn.x,0,-$n.y,$n.x,0,-ui.y,ui.x,0];return!wo(e,Fi,ki,zi,ir)||(e=[1,0,0,0,1,0,0,0,1],!wo(e,Fi,ki,zi,ir))?!1:(sr.crossVectors(Xn,$n),e=[sr.x,sr.y,sr.z],wo(e,Fi,ki,zi,ir))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,gn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(gn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Pn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Pn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Pn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Pn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Pn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Pn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Pn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Pn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Pn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Pn=[new L,new L,new L,new L,new L,new L,new L,new L],gn=new L,nr=new wn,Fi=new L,ki=new L,zi=new L,Xn=new L,$n=new L,ui=new L,Ts=new L,ir=new L,sr=new L,fi=new L;function wo(s,t,e,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){fi.fromArray(s,r);const a=i.x*Math.abs(fi.x)+i.y*Math.abs(fi.y)+i.z*Math.abs(fi.z),c=t.dot(fi),l=e.dot(fi),h=n.dot(fi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}const Ip=new wn,Es=new L,Co=new L;class Di{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Ip.setFromPoints(t).getCenter(n);let i=0;for(let r=0,o=t.length;r<o;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Es.subVectors(t,this.center);const e=Es.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Es,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Co.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Es.copy(t.center).add(Co)),this.expandByPoint(Es.copy(t.center).sub(Co))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Ln=new L,Ao=new L,rr=new L,qn=new L,Ro=new L,or=new L,Po=new L;class ni{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ln)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Ln.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ln.copy(this.origin).addScaledVector(this.direction,e),Ln.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Ao.copy(t).add(e).multiplyScalar(.5),rr.copy(e).sub(t).normalize(),qn.copy(this.origin).sub(Ao);const r=t.distanceTo(e)*.5,o=-this.direction.dot(rr),a=qn.dot(this.direction),c=-qn.dot(rr),l=qn.lengthSq(),h=Math.abs(1-o*o);let u,f,p,m;if(h>0)if(u=o*c-a,f=o*a-c,m=r*h,u>=0)if(f>=-m)if(f<=m){const _=1/h;u*=_,f*=_,p=u*(u+o*f+2*a)+f*(o*u+f+2*c)+l}else f=r,u=Math.max(0,-(o*f+a)),p=-u*u+f*(f+2*c)+l;else f=-r,u=Math.max(0,-(o*f+a)),p=-u*u+f*(f+2*c)+l;else f<=-m?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-c),r),p=-u*u+f*(f+2*c)+l):f<=m?(u=0,f=Math.min(Math.max(-r,-c),r),p=f*(f+2*c)+l):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-c),r),p=-u*u+f*(f+2*c)+l);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),p=-u*u+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Ao).addScaledVector(rr,f),p}intersectSphere(t,e){Ln.subVectors(t.center,this.origin);const n=Ln.dot(this.direction),i=Ln.dot(Ln)-n*n,r=t.radius*t.radius;if(i>r)return null;const o=Math.sqrt(r-i),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,o,a,c;const l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,i=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,i=(t.min.x-f.x)*l),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),n>o||r>i||((r>n||isNaN(n))&&(n=r),(o<i||isNaN(i))&&(i=o),u>=0?(a=(t.min.z-f.z)*u,c=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,c=(t.min.z-f.z)*u),n>c||a>i)||((a>n||n!==n)&&(n=a),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Ln)!==null}intersectTriangle(t,e,n,i,r){Ro.subVectors(e,t),or.subVectors(n,t),Po.crossVectors(Ro,or);let o=this.direction.dot(Po),a;if(o>0){if(i)return null;a=1}else if(o<0)a=-1,o=-o;else return null;qn.subVectors(this.origin,t);const c=a*this.direction.dot(or.crossVectors(qn,or));if(c<0)return null;const l=a*this.direction.dot(Ro.cross(qn));if(l<0||c+l>o)return null;const h=-a*qn.dot(Po);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Zt{constructor(t,e,n,i,r,o,a,c,l,h,u,f,p,m,_,g){Zt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,c,l,h,u,f,p,m,_,g)}set(t,e,n,i,r,o,a,c,l,h,u,f,p,m,_,g){const d=this.elements;return d[0]=t,d[4]=e,d[8]=n,d[12]=i,d[1]=r,d[5]=o,d[9]=a,d[13]=c,d[2]=l,d[6]=h,d[10]=u,d[14]=f,d[3]=p,d[7]=m,d[11]=_,d[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Zt().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/Bi.setFromMatrixColumn(t,0).length(),r=1/Bi.setFromMatrixColumn(t,1).length(),o=1/Bi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const f=o*h,p=o*u,m=a*h,_=a*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=p+m*l,e[5]=f-_*l,e[9]=-a*c,e[2]=_-f*l,e[6]=m+p*l,e[10]=o*c}else if(t.order==="YXZ"){const f=c*h,p=c*u,m=l*h,_=l*u;e[0]=f+_*a,e[4]=m*a-p,e[8]=o*l,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=p*a-m,e[6]=_+f*a,e[10]=o*c}else if(t.order==="ZXY"){const f=c*h,p=c*u,m=l*h,_=l*u;e[0]=f-_*a,e[4]=-o*u,e[8]=m+p*a,e[1]=p+m*a,e[5]=o*h,e[9]=_-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){const f=o*h,p=o*u,m=a*h,_=a*u;e[0]=c*h,e[4]=m*l-p,e[8]=f*l+_,e[1]=c*u,e[5]=_*l+f,e[9]=p*l-m,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){const f=o*c,p=o*l,m=a*c,_=a*l;e[0]=c*h,e[4]=_-f*u,e[8]=m*u+p,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=p*u+m,e[10]=f-_*u}else if(t.order==="XZY"){const f=o*c,p=o*l,m=a*c,_=a*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=f*u+_,e[5]=o*h,e[9]=p*u-m,e[2]=m*u-p,e[6]=a*h,e[10]=_*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Dp,t,Up)}lookAt(t,e,n){const i=this.elements;return Qe.subVectors(t,e),Qe.lengthSq()===0&&(Qe.z=1),Qe.normalize(),Yn.crossVectors(n,Qe),Yn.lengthSq()===0&&(Math.abs(n.z)===1?Qe.x+=1e-4:Qe.z+=1e-4,Qe.normalize(),Yn.crossVectors(n,Qe)),Yn.normalize(),ar.crossVectors(Qe,Yn),i[0]=Yn.x,i[4]=ar.x,i[8]=Qe.x,i[1]=Yn.y,i[5]=ar.y,i[9]=Qe.y,i[2]=Yn.z,i[6]=ar.z,i[10]=Qe.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],p=n[13],m=n[2],_=n[6],g=n[10],d=n[14],M=n[3],v=n[7],x=n[11],A=n[15],E=i[0],w=i[4],R=i[8],b=i[12],y=i[1],P=i[5],N=i[9],O=i[13],B=i[2],q=i[6],W=i[10],Y=i[14],z=i[3],Q=i[7],tt=i[11],rt=i[15];return r[0]=o*E+a*y+c*B+l*z,r[4]=o*w+a*P+c*q+l*Q,r[8]=o*R+a*N+c*W+l*tt,r[12]=o*b+a*O+c*Y+l*rt,r[1]=h*E+u*y+f*B+p*z,r[5]=h*w+u*P+f*q+p*Q,r[9]=h*R+u*N+f*W+p*tt,r[13]=h*b+u*O+f*Y+p*rt,r[2]=m*E+_*y+g*B+d*z,r[6]=m*w+_*P+g*q+d*Q,r[10]=m*R+_*N+g*W+d*tt,r[14]=m*b+_*O+g*Y+d*rt,r[3]=M*E+v*y+x*B+A*z,r[7]=M*w+v*P+x*q+A*Q,r[11]=M*R+v*N+x*W+A*tt,r[15]=M*b+v*O+x*Y+A*rt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],u=t[6],f=t[10],p=t[14],m=t[3],_=t[7],g=t[11],d=t[15];return m*(+r*c*u-i*l*u-r*a*f+n*l*f+i*a*p-n*c*p)+_*(+e*c*p-e*l*f+r*o*f-i*o*p+i*l*h-r*c*h)+g*(+e*l*u-e*a*p-r*o*u+n*o*p+r*a*h-n*l*h)+d*(-i*a*h-e*c*u+e*a*f+i*o*u-n*o*f+n*c*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=t[9],f=t[10],p=t[11],m=t[12],_=t[13],g=t[14],d=t[15],M=u*g*l-_*f*l+_*c*p-a*g*p-u*c*d+a*f*d,v=m*f*l-h*g*l-m*c*p+o*g*p+h*c*d-o*f*d,x=h*_*l-m*u*l+m*a*p-o*_*p-h*a*d+o*u*d,A=m*u*c-h*_*c-m*a*f+o*_*f+h*a*g-o*u*g,E=e*M+n*v+i*x+r*A;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const w=1/E;return t[0]=M*w,t[1]=(_*f*r-u*g*r-_*i*p+n*g*p+u*i*d-n*f*d)*w,t[2]=(a*g*r-_*c*r+_*i*l-n*g*l-a*i*d+n*c*d)*w,t[3]=(u*c*r-a*f*r-u*i*l+n*f*l+a*i*p-n*c*p)*w,t[4]=v*w,t[5]=(h*g*r-m*f*r+m*i*p-e*g*p-h*i*d+e*f*d)*w,t[6]=(m*c*r-o*g*r-m*i*l+e*g*l+o*i*d-e*c*d)*w,t[7]=(o*f*r-h*c*r+h*i*l-e*f*l-o*i*p+e*c*p)*w,t[8]=x*w,t[9]=(m*u*r-h*_*r-m*n*p+e*_*p+h*n*d-e*u*d)*w,t[10]=(o*_*r-m*a*r+m*n*l-e*_*l-o*n*d+e*a*d)*w,t[11]=(h*a*r-o*u*r-h*n*l+e*u*l+o*n*p-e*a*p)*w,t[12]=A*w,t[13]=(h*_*i-m*u*i+m*n*f-e*_*f-h*n*g+e*u*g)*w,t[14]=(m*a*i-o*_*i-m*n*c+e*_*c+o*n*g-e*a*g)*w,t[15]=(o*u*i-h*a*i+h*n*c-e*u*c-o*n*f+e*a*f)*w,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-i*c,l*c+i*a,0,l*a+i*c,h*a+n,h*c-i*o,0,l*c-i*a,h*c+i*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,o){return this.set(1,n,r,0,t,1,o,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,u=a+a,f=r*l,p=r*h,m=r*u,_=o*h,g=o*u,d=a*u,M=c*l,v=c*h,x=c*u,A=n.x,E=n.y,w=n.z;return i[0]=(1-(_+d))*A,i[1]=(p+x)*A,i[2]=(m-v)*A,i[3]=0,i[4]=(p-x)*E,i[5]=(1-(f+d))*E,i[6]=(g+M)*E,i[7]=0,i[8]=(m+v)*w,i[9]=(g-M)*w,i[10]=(1-(f+_))*w,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let r=Bi.set(i[0],i[1],i[2]).length();const o=Bi.set(i[4],i[5],i[6]).length(),a=Bi.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],_n.copy(this);const l=1/r,h=1/o,u=1/a;return _n.elements[0]*=l,_n.elements[1]*=l,_n.elements[2]*=l,_n.elements[4]*=h,_n.elements[5]*=h,_n.elements[6]*=h,_n.elements[8]*=u,_n.elements[9]*=u,_n.elements[10]*=u,e.setFromRotationMatrix(_n),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,i,r,o,a=Fn){const c=this.elements,l=2*r/(e-t),h=2*r/(n-i),u=(e+t)/(e-t),f=(n+i)/(n-i);let p,m;if(a===Fn)p=-(o+r)/(o-r),m=-2*o*r/(o-r);else if(a===Qr)p=-o/(o-r),m=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,o,a=Fn){const c=this.elements,l=1/(e-t),h=1/(n-i),u=1/(o-r),f=(e+t)*l,p=(n+i)*h;let m,_;if(a===Fn)m=(o+r)*u,_=-2*u;else if(a===Qr)m=r*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=_,c[14]=-m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Bi=new L,_n=new Zt,Dp=new L(0,0,0),Up=new L(1,1,1),Yn=new L,ar=new L,Qe=new L,Cl=new Zt,Al=new _s;class fn{constructor(t=0,e=0,n=0,i=fn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],o=i[4],a=i[8],c=i[1],l=i[5],h=i[9],u=i[2],f=i[6],p=i[10];switch(e){case"XYZ":this._y=Math.asin(Ge(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ge(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ge(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Ge(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Ge(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-Ge(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Cl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Cl,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Al.setFromEuler(this),this.setFromQuaternion(Al,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}fn.DEFAULT_ORDER="XYZ";class Xu{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Np=0;const Rl=new L,Vi=new _s,In=new Zt,cr=new L,ws=new L,Op=new L,Fp=new _s,Pl=new L(1,0,0),Ll=new L(0,1,0),Il=new L(0,0,1),Dl={type:"added"},kp={type:"removed"},Hi={type:"childadded",child:null},Lo={type:"childremoved",child:null};class pe extends gs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Np++}),this.uuid=zn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=pe.DEFAULT_UP.clone();const t=new L,e=new fn,n=new _s,i=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Zt},normalMatrix:{value:new Vt}}),this.matrix=new Zt,this.matrixWorld=new Zt,this.matrixAutoUpdate=pe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=pe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Xu,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Vi.setFromAxisAngle(t,e),this.quaternion.multiply(Vi),this}rotateOnWorldAxis(t,e){return Vi.setFromAxisAngle(t,e),this.quaternion.premultiply(Vi),this}rotateX(t){return this.rotateOnAxis(Pl,t)}rotateY(t){return this.rotateOnAxis(Ll,t)}rotateZ(t){return this.rotateOnAxis(Il,t)}translateOnAxis(t,e){return Rl.copy(t).applyQuaternion(this.quaternion),this.position.add(Rl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Pl,t)}translateY(t){return this.translateOnAxis(Ll,t)}translateZ(t){return this.translateOnAxis(Il,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(In.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?cr.copy(t):cr.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),ws.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?In.lookAt(ws,cr,this.up):In.lookAt(cr,ws,this.up),this.quaternion.setFromRotationMatrix(In),i&&(In.extractRotation(i.matrixWorld),Vi.setFromRotationMatrix(In),this.quaternion.premultiply(Vi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Dl),Hi.child=t,this.dispatchEvent(Hi),Hi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(kp),Lo.child=t,this.dispatchEvent(Lo),Lo.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),In.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),In.multiply(t.parent.matrixWorld)),t.applyMatrix4(In),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Dl),Hi.child=t,this.dispatchEvent(Hi),Hi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ws,t,Op),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ws,Fp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const u=c[l];r(t.shapes,u)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));i.material=a}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];i.animations.push(r(t.animations,c))}}if(e){const a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),p=o(t.animations),m=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),p.length>0&&(n.animations=p),m.length>0&&(n.nodes=m)}return n.object=i,n;function o(a){const c=[];for(const l in a){const h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}pe.DEFAULT_UP=new L(0,1,0);pe.DEFAULT_MATRIX_AUTO_UPDATE=!0;pe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const vn=new L,Dn=new L,Io=new L,Un=new L,Gi=new L,Wi=new L,Ul=new L,Do=new L,Uo=new L,No=new L,Oo=new oe,Fo=new oe,ko=new oe;class ln{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),vn.subVectors(t,e),i.cross(vn);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){vn.subVectors(i,e),Dn.subVectors(n,e),Io.subVectors(t,e);const o=vn.dot(vn),a=vn.dot(Dn),c=vn.dot(Io),l=Dn.dot(Dn),h=Dn.dot(Io),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;const f=1/u,p=(l*c-a*h)*f,m=(o*h-a*c)*f;return r.set(1-p-m,m,p)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Un)===null?!1:Un.x>=0&&Un.y>=0&&Un.x+Un.y<=1}static getInterpolation(t,e,n,i,r,o,a,c){return this.getBarycoord(t,e,n,i,Un)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Un.x),c.addScaledVector(o,Un.y),c.addScaledVector(a,Un.z),c)}static getInterpolatedAttribute(t,e,n,i,r,o){return Oo.setScalar(0),Fo.setScalar(0),ko.setScalar(0),Oo.fromBufferAttribute(t,e),Fo.fromBufferAttribute(t,n),ko.fromBufferAttribute(t,i),o.setScalar(0),o.addScaledVector(Oo,r.x),o.addScaledVector(Fo,r.y),o.addScaledVector(ko,r.z),o}static isFrontFacing(t,e,n,i){return vn.subVectors(n,e),Dn.subVectors(t,e),vn.cross(Dn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return vn.subVectors(this.c,this.b),Dn.subVectors(this.a,this.b),vn.cross(Dn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return ln.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return ln.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return ln.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return ln.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return ln.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let o,a;Gi.subVectors(i,n),Wi.subVectors(r,n),Do.subVectors(t,n);const c=Gi.dot(Do),l=Wi.dot(Do);if(c<=0&&l<=0)return e.copy(n);Uo.subVectors(t,i);const h=Gi.dot(Uo),u=Wi.dot(Uo);if(h>=0&&u<=h)return e.copy(i);const f=c*u-h*l;if(f<=0&&c>=0&&h<=0)return o=c/(c-h),e.copy(n).addScaledVector(Gi,o);No.subVectors(t,r);const p=Gi.dot(No),m=Wi.dot(No);if(m>=0&&p<=m)return e.copy(r);const _=p*l-c*m;if(_<=0&&l>=0&&m<=0)return a=l/(l-m),e.copy(n).addScaledVector(Wi,a);const g=h*m-p*u;if(g<=0&&u-h>=0&&p-m>=0)return Ul.subVectors(r,i),a=(u-h)/(u-h+(p-m)),e.copy(i).addScaledVector(Ul,a);const d=1/(g+_+f);return o=_*d,a=f*d,e.copy(n).addScaledVector(Gi,o).addScaledVector(Wi,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const $u={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},jn={h:0,s:0,l:0},lr={h:0,s:0,l:0};function zo(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class kt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Oe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Kt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=Kt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Kt.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=Kt.workingColorSpace){if(t=wc(t,1),e=Ge(e,0,1),n=Ge(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=zo(o,r,t+1/3),this.g=zo(o,r,t),this.b=zo(o,r,t-1/3)}return Kt.toWorkingColorSpace(this,i),this}setStyle(t,e=Oe){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Oe){const n=$u[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Bn(t.r),this.g=Bn(t.g),this.b=Bn(t.b),this}copyLinearToSRGB(t){return this.r=as(t.r),this.g=as(t.g),this.b=as(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Oe){return Kt.fromWorkingColorSpace(De.copy(this),t),Math.round(Ge(De.r*255,0,255))*65536+Math.round(Ge(De.g*255,0,255))*256+Math.round(Ge(De.b*255,0,255))}getHexString(t=Oe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Kt.workingColorSpace){Kt.fromWorkingColorSpace(De.copy(this),e);const n=De.r,i=De.g,r=De.b,o=Math.max(n,i,r),a=Math.min(n,i,r);let c,l;const h=(a+o)/2;if(a===o)c=0,l=0;else{const u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(i-r)/u+(i<r?6:0);break;case i:c=(r-n)/u+2;break;case r:c=(n-i)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=Kt.workingColorSpace){return Kt.fromWorkingColorSpace(De.copy(this),e),t.r=De.r,t.g=De.g,t.b=De.b,t}getStyle(t=Oe){Kt.fromWorkingColorSpace(De.copy(this),t);const e=De.r,n=De.g,i=De.b;return t!==Oe?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(jn),this.setHSL(jn.h+t,jn.s+e,jn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(jn),t.getHSL(lr);const n=Vs(jn.h,lr.h,e),i=Vs(jn.s,lr.s,e),r=Vs(jn.l,lr.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const De=new kt;kt.NAMES=$u;let zp=0;class li extends gs{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:zp++}),this.uuid=zn(),this.name="",this.blending=rs,this.side=ci,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=_a,this.blendDst=va,this.blendEquation=yi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new kt(0,0,0),this.blendAlpha=0,this.depthFunc=cs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=_l,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ni,this.stencilZFail=Ni,this.stencilZPass=Ni,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==rs&&(n.blending=this.blending),this.side!==ci&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==_a&&(n.blendSrc=this.blendSrc),this.blendDst!==va&&(n.blendDst=this.blendDst),this.blendEquation!==yi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==cs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==_l&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ni&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ni&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ni&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(e){const r=i(t.textures),o=i(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class en extends li{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new kt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fn,this.combine=vc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const xe=new L,hr=new Ft;class Ke{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ec,this.updateRanges=[],this.gpuType=En,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)hr.fromBufferAttribute(this,e),hr.applyMatrix3(t),this.setXY(e,hr.x,hr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)xe.fromBufferAttribute(this,e),xe.applyMatrix3(t),this.setXYZ(e,xe.x,xe.y,xe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)xe.fromBufferAttribute(this,e),xe.applyMatrix4(t),this.setXYZ(e,xe.x,xe.y,xe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)xe.fromBufferAttribute(this,e),xe.applyNormalMatrix(t),this.setXYZ(e,xe.x,xe.y,xe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)xe.fromBufferAttribute(this,e),xe.transformDirection(t),this.setXYZ(e,xe.x,xe.y,xe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=xn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ne(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=xn(e,this.array)),e}setX(t,e){return this.normalized&&(e=ne(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=xn(e,this.array)),e}setY(t,e){return this.normalized&&(e=ne(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=xn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ne(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=xn(e,this.array)),e}setW(t,e){return this.normalized&&(e=ne(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ne(e,this.array),n=ne(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=ne(e,this.array),n=ne(n,this.array),i=ne(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=ne(e,this.array),n=ne(n,this.array),i=ne(i,this.array),r=ne(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ec&&(t.usage=this.usage),t}}class qu extends Ke{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Yu extends Ke{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ve extends Ke{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Bp=0;const on=new Zt,Bo=new pe,Xi=new L,tn=new wn,Cs=new wn,we=new L;class Re extends gs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Bp++}),this.uuid=zn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Hu(t)?Yu:qu)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Vt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return on.makeRotationFromQuaternion(t),this.applyMatrix4(on),this}rotateX(t){return on.makeRotationX(t),this.applyMatrix4(on),this}rotateY(t){return on.makeRotationY(t),this.applyMatrix4(on),this}rotateZ(t){return on.makeRotationZ(t),this.applyMatrix4(on),this}translate(t,e,n){return on.makeTranslation(t,e,n),this.applyMatrix4(on),this}scale(t,e,n){return on.makeScale(t,e,n),this.applyMatrix4(on),this}lookAt(t){return Bo.lookAt(t),Bo.updateMatrix(),this.applyMatrix4(Bo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Xi).negate(),this.translate(Xi.x,Xi.y,Xi.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const o=t[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ve(n,3))}else{for(let n=0,i=e.count;n<i;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wn);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];tn.setFromBufferAttribute(r),this.morphTargetsRelative?(we.addVectors(this.boundingBox.min,tn.min),this.boundingBox.expandByPoint(we),we.addVectors(this.boundingBox.max,tn.max),this.boundingBox.expandByPoint(we)):(this.boundingBox.expandByPoint(tn.min),this.boundingBox.expandByPoint(tn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Di);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){const n=this.boundingSphere.center;if(tn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];Cs.setFromBufferAttribute(a),this.morphTargetsRelative?(we.addVectors(tn.min,Cs.min),tn.expandByPoint(we),we.addVectors(tn.max,Cs.max),tn.expandByPoint(we)):(tn.expandByPoint(Cs.min),tn.expandByPoint(Cs.max))}tn.getCenter(n);let i=0;for(let r=0,o=t.count;r<o;r++)we.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(we));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)we.fromBufferAttribute(a,l),c&&(Xi.fromBufferAttribute(t,l),we.add(Xi)),i=Math.max(i,n.distanceToSquared(we))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ke(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],c=[];for(let R=0;R<n.count;R++)a[R]=new L,c[R]=new L;const l=new L,h=new L,u=new L,f=new Ft,p=new Ft,m=new Ft,_=new L,g=new L;function d(R,b,y){l.fromBufferAttribute(n,R),h.fromBufferAttribute(n,b),u.fromBufferAttribute(n,y),f.fromBufferAttribute(r,R),p.fromBufferAttribute(r,b),m.fromBufferAttribute(r,y),h.sub(l),u.sub(l),p.sub(f),m.sub(f);const P=1/(p.x*m.y-m.x*p.y);isFinite(P)&&(_.copy(h).multiplyScalar(m.y).addScaledVector(u,-p.y).multiplyScalar(P),g.copy(u).multiplyScalar(p.x).addScaledVector(h,-m.x).multiplyScalar(P),a[R].add(_),a[b].add(_),a[y].add(_),c[R].add(g),c[b].add(g),c[y].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let R=0,b=M.length;R<b;++R){const y=M[R],P=y.start,N=y.count;for(let O=P,B=P+N;O<B;O+=3)d(t.getX(O+0),t.getX(O+1),t.getX(O+2))}const v=new L,x=new L,A=new L,E=new L;function w(R){A.fromBufferAttribute(i,R),E.copy(A);const b=a[R];v.copy(b),v.sub(A.multiplyScalar(A.dot(b))).normalize(),x.crossVectors(E,b);const P=x.dot(c[R])<0?-1:1;o.setXYZW(R,v.x,v.y,v.z,P)}for(let R=0,b=M.length;R<b;++R){const y=M[R],P=y.start,N=y.count;for(let O=P,B=P+N;O<B;O+=3)w(t.getX(O+0)),w(t.getX(O+1)),w(t.getX(O+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ke(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,p=n.count;f<p;f++)n.setXYZ(f,0,0,0);const i=new L,r=new L,o=new L,a=new L,c=new L,l=new L,h=new L,u=new L;if(t)for(let f=0,p=t.count;f<p;f+=3){const m=t.getX(f+0),_=t.getX(f+1),g=t.getX(f+2);i.fromBufferAttribute(e,m),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,g),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),a.fromBufferAttribute(n,m),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,g),a.add(h),c.add(h),l.add(h),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,p=e.count;f<p;f+=3)i.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)we.fromBufferAttribute(t,e),we.normalize(),t.setXYZ(e,we.x,we.y,we.z)}toNonIndexed(){function t(a,c){const l=a.array,h=a.itemSize,u=a.normalized,f=new l.constructor(c.length*h);let p=0,m=0;for(let _=0,g=c.length;_<g;_++){a.isInterleavedBufferAttribute?p=c[_]*a.data.stride+a.offset:p=c[_]*h;for(let d=0;d<h;d++)f[m++]=l[p++]}return new Ke(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Re,n=this.index.array,i=this.attributes;for(const a in i){const c=i[a],l=t(c,n);e.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){const f=l[h],p=t(f,n);c.push(p)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const c in n){const l=n[c];t.data.attributes[c]=l.toJSON(t.data)}const i={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){const p=l[u];h.push(p.toJSON(t.data))}h.length>0&&(i[c]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const i=t.attributes;for(const l in i){const h=i[l];this.setAttribute(l,h.clone(e))}const r=t.morphAttributes;for(const l in r){const h=[],u=r[l];for(let f=0,p=u.length;f<p;f++)h.push(u[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let l=0,h=o.length;l<h;l++){const u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Nl=new Zt,di=new ni,ur=new Di,Ol=new L,fr=new L,dr=new L,pr=new L,Vo=new L,mr=new L,Fl=new L,gr=new L;class It extends pe{constructor(t=new Re,e=new en){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){const a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const a=this.morphTargetInfluences;if(r&&a){mr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const h=a[c],u=r[c];h!==0&&(Vo.fromBufferAttribute(u,t),o?mr.addScaledVector(Vo,h):mr.addScaledVector(Vo.sub(e),h))}e.add(mr)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ur.copy(n.boundingSphere),ur.applyMatrix4(r),di.copy(t.ray).recast(t.near),!(ur.containsPoint(di.origin)===!1&&(di.intersectSphere(ur,Ol)===null||di.origin.distanceToSquared(Ol)>(t.far-t.near)**2))&&(Nl.copy(r).invert(),di.copy(t.ray).applyMatrix4(Nl),!(n.boundingBox!==null&&di.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,di)))}_computeIntersections(t,e,n){let i;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,_=f.length;m<_;m++){const g=f[m],d=o[g.materialIndex],M=Math.max(g.start,p.start),v=Math.min(a.count,Math.min(g.start+g.count,p.start+p.count));for(let x=M,A=v;x<A;x+=3){const E=a.getX(x),w=a.getX(x+1),R=a.getX(x+2);i=_r(this,d,t,n,l,h,u,E,w,R),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const m=Math.max(0,p.start),_=Math.min(a.count,p.start+p.count);for(let g=m,d=_;g<d;g+=3){const M=a.getX(g),v=a.getX(g+1),x=a.getX(g+2);i=_r(this,o,t,n,l,h,u,M,v,x),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(c!==void 0)if(Array.isArray(o))for(let m=0,_=f.length;m<_;m++){const g=f[m],d=o[g.materialIndex],M=Math.max(g.start,p.start),v=Math.min(c.count,Math.min(g.start+g.count,p.start+p.count));for(let x=M,A=v;x<A;x+=3){const E=x,w=x+1,R=x+2;i=_r(this,d,t,n,l,h,u,E,w,R),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const m=Math.max(0,p.start),_=Math.min(c.count,p.start+p.count);for(let g=m,d=_;g<d;g+=3){const M=g,v=g+1,x=g+2;i=_r(this,o,t,n,l,h,u,M,v,x),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}}function Vp(s,t,e,n,i,r,o,a){let c;if(t.side===We?c=n.intersectTriangle(o,r,i,!0,a):c=n.intersectTriangle(i,r,o,t.side===ci,a),c===null)return null;gr.copy(a),gr.applyMatrix4(s.matrixWorld);const l=e.ray.origin.distanceTo(gr);return l<e.near||l>e.far?null:{distance:l,point:gr.clone(),object:s}}function _r(s,t,e,n,i,r,o,a,c,l){s.getVertexPosition(a,fr),s.getVertexPosition(c,dr),s.getVertexPosition(l,pr);const h=Vp(s,t,e,n,fr,dr,pr,Fl);if(h){const u=new L;ln.getBarycoord(Fl,fr,dr,pr,u),i&&(h.uv=ln.getInterpolatedAttribute(i,a,c,l,u,new Ft)),r&&(h.uv1=ln.getInterpolatedAttribute(r,a,c,l,u,new Ft)),o&&(h.normal=ln.getInterpolatedAttribute(o,a,c,l,u,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const f={a,b:c,c:l,normal:new L,materialIndex:0};ln.getNormal(fr,dr,pr,f.normal),h.face=f,h.barycoord=u}return h}class Ae extends Re{constructor(t=1,e=1,n=1,i=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:o};const a=this;i=Math.floor(i),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],h=[],u=[];let f=0,p=0;m("z","y","x",-1,-1,n,e,t,o,r,0),m("z","y","x",1,-1,n,e,-t,o,r,1),m("x","z","y",1,1,t,n,e,i,o,2),m("x","z","y",1,-1,t,n,-e,i,o,3),m("x","y","z",1,-1,t,e,n,i,r,4),m("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(c),this.setAttribute("position",new ve(l,3)),this.setAttribute("normal",new ve(h,3)),this.setAttribute("uv",new ve(u,2));function m(_,g,d,M,v,x,A,E,w,R,b){const y=x/w,P=A/R,N=x/2,O=A/2,B=E/2,q=w+1,W=R+1;let Y=0,z=0;const Q=new L;for(let tt=0;tt<W;tt++){const rt=tt*P-O;for(let wt=0;wt<q;wt++){const $t=wt*y-N;Q[_]=$t*M,Q[g]=rt*v,Q[d]=B,l.push(Q.x,Q.y,Q.z),Q[_]=0,Q[g]=0,Q[d]=E>0?1:-1,h.push(Q.x,Q.y,Q.z),u.push(wt/w),u.push(1-tt/R),Y+=1}}for(let tt=0;tt<R;tt++)for(let rt=0;rt<w;rt++){const wt=f+rt+q*tt,$t=f+rt+q*(tt+1),X=f+(rt+1)+q*(tt+1),nt=f+(rt+1)+q*tt;c.push(wt,$t,nt),c.push($t,X,nt),z+=6}a.addGroup(p,z,b),p+=z,f+=Y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ae(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function ps(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Ve(s){const t={};for(let e=0;e<s.length;e++){const n=ps(s[e]);for(const i in n)t[i]=n[i]}return t}function Hp(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function ju(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Kt.workingColorSpace}const Gp={clone:ps,merge:Ve};var Wp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Xp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Hn extends li{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Wp,this.fragmentShader=Xp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ps(t.uniforms),this.uniformsGroups=Hp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const o=this.uniforms[i].value;o&&o.isTexture?e.uniforms[i]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[i]={type:"m4",value:o.toArray()}:e.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Ku extends pe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Zt,this.projectionMatrix=new Zt,this.projectionMatrixInverse=new Zt,this.coordinateSystem=Fn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Kn=new L,kl=new Ft,zl=new Ft;class je extends Ku{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=ds*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Bs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ds*2*Math.atan(Math.tan(Bs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Kn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Kn.x,Kn.y).multiplyScalar(-t/Kn.z),Kn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Kn.x,Kn.y).multiplyScalar(-t/Kn.z)}getViewSize(t,e){return this.getViewBounds(t,kl,zl),e.subVectors(zl,kl)}setViewOffset(t,e,n,i,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Bs*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*i/c,e-=o.offsetY*n/l,i*=o.width/c,n*=o.height/l}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const $i=-90,qi=1;class $p extends pe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new je($i,qi,t,e);i.layers=this.layers,this.add(i);const r=new je($i,qi,t,e);r.layers=this.layers,this.add(r);const o=new je($i,qi,t,e);o.layers=this.layers,this.add(o);const a=new je($i,qi,t,e);a.layers=this.layers,this.add(a);const c=new je($i,qi,t,e);c.layers=this.layers,this.add(c);const l=new je($i,qi,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,o,a,c]=e;for(const l of e)this.remove(l);if(t===Fn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Qr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,o),t.setRenderTarget(n,2,i),t.render(e,a),t.setRenderTarget(n,3,i),t.render(e,c),t.setRenderTarget(n,4,i),t.render(e,l),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(u,f,p),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}}class Ju extends Fe{constructor(t,e,n,i,r,o,a,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:ls,super(t,e,n,i,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class qp extends Ai{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Ju(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Tn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Ae(5,5,5),r=new Hn({name:"CubemapFromEquirect",uniforms:ps(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:We,blending:ri});r.uniforms.tEquirect.value=e;const o=new It(i,r),a=e.minFilter;return e.minFilter===Ti&&(e.minFilter=Tn),new $p(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,i){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,i);t.setRenderTarget(r)}}const Ho=new L,Yp=new L,jp=new Vt;class _i{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=Ho.subVectors(n,e).cross(Yp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Ho),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||jp.getNormalMatrix(t),i=this.coplanarPoint(Ho).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const pi=new Di,vr=new L;class Cc{constructor(t=new _i,e=new _i,n=new _i,i=new _i,r=new _i,o=new _i){this.planes=[t,e,n,i,r,o]}set(t,e,n,i,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(i),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Fn){const n=this.planes,i=t.elements,r=i[0],o=i[1],a=i[2],c=i[3],l=i[4],h=i[5],u=i[6],f=i[7],p=i[8],m=i[9],_=i[10],g=i[11],d=i[12],M=i[13],v=i[14],x=i[15];if(n[0].setComponents(c-r,f-l,g-p,x-d).normalize(),n[1].setComponents(c+r,f+l,g+p,x+d).normalize(),n[2].setComponents(c+o,f+h,g+m,x+M).normalize(),n[3].setComponents(c-o,f-h,g-m,x-M).normalize(),n[4].setComponents(c-a,f-u,g-_,x-v).normalize(),e===Fn)n[5].setComponents(c+a,f+u,g+_,x+v).normalize();else if(e===Qr)n[5].setComponents(a,u,_,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),pi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),pi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(pi)}intersectsSprite(t){return pi.center.set(0,0,0),pi.radius=.7071067811865476,pi.applyMatrix4(t.matrixWorld),this.intersectsSphere(pi)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(vr.x=i.normal.x>0?t.max.x:t.min.x,vr.y=i.normal.y>0?t.max.y:t.min.y,vr.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(vr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Zu(){let s=null,t=!1,e=null,n=null;function i(r,o){e(r,o),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Kp(s){const t=new WeakMap;function e(a,c){const l=a.array,h=a.usage,u=l.byteLength,f=s.createBuffer();s.bindBuffer(c,f),s.bufferData(c,l,h),a.onUploadCallback();let p;if(l instanceof Float32Array)p=s.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?p=s.HALF_FLOAT:p=s.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=s.SHORT;else if(l instanceof Uint32Array)p=s.UNSIGNED_INT;else if(l instanceof Int32Array)p=s.INT;else if(l instanceof Int8Array)p=s.BYTE;else if(l instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){const h=c.array,u=c.updateRanges;if(s.bindBuffer(l,a),u.length===0)s.bufferSubData(l,0,h);else{u.sort((p,m)=>p.start-m.start);let f=0;for(let p=1;p<u.length;p++){const m=u[f],_=u[p];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++f,u[f]=_)}u.length=f+1;for(let p=0,m=u.length;p<m;p++){const _=u[p];s.bufferSubData(l,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=t.get(a);c&&(s.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:i,remove:r,update:o}}class an extends Re{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(i),l=a+1,h=c+1,u=t/a,f=e/c,p=[],m=[],_=[],g=[];for(let d=0;d<h;d++){const M=d*f-o;for(let v=0;v<l;v++){const x=v*u-r;m.push(x,-M,0),_.push(0,0,1),g.push(v/a),g.push(1-d/c)}}for(let d=0;d<c;d++)for(let M=0;M<a;M++){const v=M+l*d,x=M+l*(d+1),A=M+1+l*(d+1),E=M+1+l*d;p.push(v,x,E),p.push(x,A,E)}this.setIndex(p),this.setAttribute("position",new ve(m,3)),this.setAttribute("normal",new ve(_,3)),this.setAttribute("uv",new ve(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new an(t.width,t.height,t.widthSegments,t.heightSegments)}}var Jp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Zp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Qp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,tm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,em=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,nm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,im=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,sm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,rm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,om=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,am=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,cm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,lm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,hm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,um=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,fm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,dm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,pm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,mm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,gm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,_m=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,vm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,xm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,ym=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Mm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Sm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,bm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Tm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Em=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,wm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Cm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Am=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Rm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Pm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Lm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Im=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Dm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Um=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Nm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Om=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Fm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,km=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,zm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Bm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Vm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Hm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Gm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Wm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Xm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,$m=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,qm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ym=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,jm=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Km=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Jm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Zm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Qm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,t0=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,e0=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,n0=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,i0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,s0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,r0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,o0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,a0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,c0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,l0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,h0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,u0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,f0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,d0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,p0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,m0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,g0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,v0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,x0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,y0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,M0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,S0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,b0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,T0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,E0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,w0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,C0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,A0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,R0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,P0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,L0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,I0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,D0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,U0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,N0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,O0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,F0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,k0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,z0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,B0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,V0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,H0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,G0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,W0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,X0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,$0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,q0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Y0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,j0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const K0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,J0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Z0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Q0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,eg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ng=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,ig=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,sg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,rg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,og=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ag=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,lg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,hg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ug=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,dg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,pg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,mg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,_g=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,vg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,xg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Mg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,bg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Eg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,wg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Cg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ag=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Rg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Wt={alphahash_fragment:Jp,alphahash_pars_fragment:Zp,alphamap_fragment:Qp,alphamap_pars_fragment:tm,alphatest_fragment:em,alphatest_pars_fragment:nm,aomap_fragment:im,aomap_pars_fragment:sm,batching_pars_vertex:rm,batching_vertex:om,begin_vertex:am,beginnormal_vertex:cm,bsdfs:lm,iridescence_fragment:hm,bumpmap_pars_fragment:um,clipping_planes_fragment:fm,clipping_planes_pars_fragment:dm,clipping_planes_pars_vertex:pm,clipping_planes_vertex:mm,color_fragment:gm,color_pars_fragment:_m,color_pars_vertex:vm,color_vertex:xm,common:ym,cube_uv_reflection_fragment:Mm,defaultnormal_vertex:Sm,displacementmap_pars_vertex:bm,displacementmap_vertex:Tm,emissivemap_fragment:Em,emissivemap_pars_fragment:wm,colorspace_fragment:Cm,colorspace_pars_fragment:Am,envmap_fragment:Rm,envmap_common_pars_fragment:Pm,envmap_pars_fragment:Lm,envmap_pars_vertex:Im,envmap_physical_pars_fragment:Gm,envmap_vertex:Dm,fog_vertex:Um,fog_pars_vertex:Nm,fog_fragment:Om,fog_pars_fragment:Fm,gradientmap_pars_fragment:km,lightmap_pars_fragment:zm,lights_lambert_fragment:Bm,lights_lambert_pars_fragment:Vm,lights_pars_begin:Hm,lights_toon_fragment:Wm,lights_toon_pars_fragment:Xm,lights_phong_fragment:$m,lights_phong_pars_fragment:qm,lights_physical_fragment:Ym,lights_physical_pars_fragment:jm,lights_fragment_begin:Km,lights_fragment_maps:Jm,lights_fragment_end:Zm,logdepthbuf_fragment:Qm,logdepthbuf_pars_fragment:t0,logdepthbuf_pars_vertex:e0,logdepthbuf_vertex:n0,map_fragment:i0,map_pars_fragment:s0,map_particle_fragment:r0,map_particle_pars_fragment:o0,metalnessmap_fragment:a0,metalnessmap_pars_fragment:c0,morphinstance_vertex:l0,morphcolor_vertex:h0,morphnormal_vertex:u0,morphtarget_pars_vertex:f0,morphtarget_vertex:d0,normal_fragment_begin:p0,normal_fragment_maps:m0,normal_pars_fragment:g0,normal_pars_vertex:_0,normal_vertex:v0,normalmap_pars_fragment:x0,clearcoat_normal_fragment_begin:y0,clearcoat_normal_fragment_maps:M0,clearcoat_pars_fragment:S0,iridescence_pars_fragment:b0,opaque_fragment:T0,packing:E0,premultiplied_alpha_fragment:w0,project_vertex:C0,dithering_fragment:A0,dithering_pars_fragment:R0,roughnessmap_fragment:P0,roughnessmap_pars_fragment:L0,shadowmap_pars_fragment:I0,shadowmap_pars_vertex:D0,shadowmap_vertex:U0,shadowmask_pars_fragment:N0,skinbase_vertex:O0,skinning_pars_vertex:F0,skinning_vertex:k0,skinnormal_vertex:z0,specularmap_fragment:B0,specularmap_pars_fragment:V0,tonemapping_fragment:H0,tonemapping_pars_fragment:G0,transmission_fragment:W0,transmission_pars_fragment:X0,uv_pars_fragment:$0,uv_pars_vertex:q0,uv_vertex:Y0,worldpos_vertex:j0,background_vert:K0,background_frag:J0,backgroundCube_vert:Z0,backgroundCube_frag:Q0,cube_vert:tg,cube_frag:eg,depth_vert:ng,depth_frag:ig,distanceRGBA_vert:sg,distanceRGBA_frag:rg,equirect_vert:og,equirect_frag:ag,linedashed_vert:cg,linedashed_frag:lg,meshbasic_vert:hg,meshbasic_frag:ug,meshlambert_vert:fg,meshlambert_frag:dg,meshmatcap_vert:pg,meshmatcap_frag:mg,meshnormal_vert:gg,meshnormal_frag:_g,meshphong_vert:vg,meshphong_frag:xg,meshphysical_vert:yg,meshphysical_frag:Mg,meshtoon_vert:Sg,meshtoon_frag:bg,points_vert:Tg,points_frag:Eg,shadow_vert:wg,shadow_frag:Cg,sprite_vert:Ag,sprite_frag:Rg},at={common:{diffuse:{value:new kt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Vt},alphaMap:{value:null},alphaMapTransform:{value:new Vt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Vt}},envmap:{envMap:{value:null},envMapRotation:{value:new Vt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Vt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Vt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Vt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Vt},normalScale:{value:new Ft(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Vt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Vt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Vt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Vt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new kt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new kt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Vt},alphaTest:{value:0},uvTransform:{value:new Vt}},sprite:{diffuse:{value:new kt(16777215)},opacity:{value:1},center:{value:new Ft(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Vt},alphaMap:{value:null},alphaMapTransform:{value:new Vt},alphaTest:{value:0}}},bn={basic:{uniforms:Ve([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.fog]),vertexShader:Wt.meshbasic_vert,fragmentShader:Wt.meshbasic_frag},lambert:{uniforms:Ve([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.fog,at.lights,{emissive:{value:new kt(0)}}]),vertexShader:Wt.meshlambert_vert,fragmentShader:Wt.meshlambert_frag},phong:{uniforms:Ve([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.fog,at.lights,{emissive:{value:new kt(0)},specular:{value:new kt(1118481)},shininess:{value:30}}]),vertexShader:Wt.meshphong_vert,fragmentShader:Wt.meshphong_frag},standard:{uniforms:Ve([at.common,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.roughnessmap,at.metalnessmap,at.fog,at.lights,{emissive:{value:new kt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag},toon:{uniforms:Ve([at.common,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.gradientmap,at.fog,at.lights,{emissive:{value:new kt(0)}}]),vertexShader:Wt.meshtoon_vert,fragmentShader:Wt.meshtoon_frag},matcap:{uniforms:Ve([at.common,at.bumpmap,at.normalmap,at.displacementmap,at.fog,{matcap:{value:null}}]),vertexShader:Wt.meshmatcap_vert,fragmentShader:Wt.meshmatcap_frag},points:{uniforms:Ve([at.points,at.fog]),vertexShader:Wt.points_vert,fragmentShader:Wt.points_frag},dashed:{uniforms:Ve([at.common,at.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Wt.linedashed_vert,fragmentShader:Wt.linedashed_frag},depth:{uniforms:Ve([at.common,at.displacementmap]),vertexShader:Wt.depth_vert,fragmentShader:Wt.depth_frag},normal:{uniforms:Ve([at.common,at.bumpmap,at.normalmap,at.displacementmap,{opacity:{value:1}}]),vertexShader:Wt.meshnormal_vert,fragmentShader:Wt.meshnormal_frag},sprite:{uniforms:Ve([at.sprite,at.fog]),vertexShader:Wt.sprite_vert,fragmentShader:Wt.sprite_frag},background:{uniforms:{uvTransform:{value:new Vt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Wt.background_vert,fragmentShader:Wt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Vt}},vertexShader:Wt.backgroundCube_vert,fragmentShader:Wt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Wt.cube_vert,fragmentShader:Wt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Wt.equirect_vert,fragmentShader:Wt.equirect_frag},distanceRGBA:{uniforms:Ve([at.common,at.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Wt.distanceRGBA_vert,fragmentShader:Wt.distanceRGBA_frag},shadow:{uniforms:Ve([at.lights,at.fog,{color:{value:new kt(0)},opacity:{value:1}}]),vertexShader:Wt.shadow_vert,fragmentShader:Wt.shadow_frag}};bn.physical={uniforms:Ve([bn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Vt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Vt},clearcoatNormalScale:{value:new Ft(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Vt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Vt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Vt},sheen:{value:0},sheenColor:{value:new kt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Vt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Vt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Vt},transmissionSamplerSize:{value:new Ft},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Vt},attenuationDistance:{value:0},attenuationColor:{value:new kt(0)},specularColor:{value:new kt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Vt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Vt},anisotropyVector:{value:new Ft},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Vt}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag};const xr={r:0,b:0,g:0},mi=new fn,Pg=new Zt;function Lg(s,t,e,n,i,r,o){const a=new kt(0);let c=r===!0?0:1,l,h,u=null,f=0,p=null;function m(M){let v=M.isScene===!0?M.background:null;return v&&v.isTexture&&(v=(M.backgroundBlurriness>0?e:t).get(v)),v}function _(M){let v=!1;const x=m(M);x===null?d(a,c):x&&x.isColor&&(d(x,1),v=!0);const A=s.xr.getEnvironmentBlendMode();A==="additive"?n.buffers.color.setClear(0,0,0,1,o):A==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(s.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function g(M,v){const x=m(v);x&&(x.isCubeTexture||x.mapping===co)?(h===void 0&&(h=new It(new Ae(1,1,1),new Hn({name:"BackgroundCubeMaterial",uniforms:ps(bn.backgroundCube.uniforms),vertexShader:bn.backgroundCube.vertexShader,fragmentShader:bn.backgroundCube.fragmentShader,side:We,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,E,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),mi.copy(v.backgroundRotation),mi.x*=-1,mi.y*=-1,mi.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(mi.y*=-1,mi.z*=-1),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Pg.makeRotationFromEuler(mi)),h.material.toneMapped=Kt.getTransfer(x.colorSpace)!==re,(u!==x||f!==x.version||p!==s.toneMapping)&&(h.material.needsUpdate=!0,u=x,f=x.version,p=s.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new It(new an(2,2),new Hn({name:"BackgroundMaterial",uniforms:ps(bn.background.uniforms),vertexShader:bn.background.vertexShader,fragmentShader:bn.background.fragmentShader,side:ci,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=Kt.getTransfer(x.colorSpace)!==re,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||f!==x.version||p!==s.toneMapping)&&(l.material.needsUpdate=!0,u=x,f=x.version,p=s.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null))}function d(M,v){M.getRGB(xr,ju(s)),n.buffers.color.setClear(xr.r,xr.g,xr.b,v,o)}return{getClearColor:function(){return a},setClearColor:function(M,v=1){a.set(M),c=v,d(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(M){c=M,d(a,c)},render:_,addToRenderList:g}}function Ig(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=f(null);let r=i,o=!1;function a(y,P,N,O,B){let q=!1;const W=u(O,N,P);r!==W&&(r=W,l(r.object)),q=p(y,O,N,B),q&&m(y,O,N,B),B!==null&&t.update(B,s.ELEMENT_ARRAY_BUFFER),(q||o)&&(o=!1,x(y,P,N,O),B!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function c(){return s.createVertexArray()}function l(y){return s.bindVertexArray(y)}function h(y){return s.deleteVertexArray(y)}function u(y,P,N){const O=N.wireframe===!0;let B=n[y.id];B===void 0&&(B={},n[y.id]=B);let q=B[P.id];q===void 0&&(q={},B[P.id]=q);let W=q[O];return W===void 0&&(W=f(c()),q[O]=W),W}function f(y){const P=[],N=[],O=[];for(let B=0;B<e;B++)P[B]=0,N[B]=0,O[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:N,attributeDivisors:O,object:y,attributes:{},index:null}}function p(y,P,N,O){const B=r.attributes,q=P.attributes;let W=0;const Y=N.getAttributes();for(const z in Y)if(Y[z].location>=0){const tt=B[z];let rt=q[z];if(rt===void 0&&(z==="instanceMatrix"&&y.instanceMatrix&&(rt=y.instanceMatrix),z==="instanceColor"&&y.instanceColor&&(rt=y.instanceColor)),tt===void 0||tt.attribute!==rt||rt&&tt.data!==rt.data)return!0;W++}return r.attributesNum!==W||r.index!==O}function m(y,P,N,O){const B={},q=P.attributes;let W=0;const Y=N.getAttributes();for(const z in Y)if(Y[z].location>=0){let tt=q[z];tt===void 0&&(z==="instanceMatrix"&&y.instanceMatrix&&(tt=y.instanceMatrix),z==="instanceColor"&&y.instanceColor&&(tt=y.instanceColor));const rt={};rt.attribute=tt,tt&&tt.data&&(rt.data=tt.data),B[z]=rt,W++}r.attributes=B,r.attributesNum=W,r.index=O}function _(){const y=r.newAttributes;for(let P=0,N=y.length;P<N;P++)y[P]=0}function g(y){d(y,0)}function d(y,P){const N=r.newAttributes,O=r.enabledAttributes,B=r.attributeDivisors;N[y]=1,O[y]===0&&(s.enableVertexAttribArray(y),O[y]=1),B[y]!==P&&(s.vertexAttribDivisor(y,P),B[y]=P)}function M(){const y=r.newAttributes,P=r.enabledAttributes;for(let N=0,O=P.length;N<O;N++)P[N]!==y[N]&&(s.disableVertexAttribArray(N),P[N]=0)}function v(y,P,N,O,B,q,W){W===!0?s.vertexAttribIPointer(y,P,N,B,q):s.vertexAttribPointer(y,P,N,O,B,q)}function x(y,P,N,O){_();const B=O.attributes,q=N.getAttributes(),W=P.defaultAttributeValues;for(const Y in q){const z=q[Y];if(z.location>=0){let Q=B[Y];if(Q===void 0&&(Y==="instanceMatrix"&&y.instanceMatrix&&(Q=y.instanceMatrix),Y==="instanceColor"&&y.instanceColor&&(Q=y.instanceColor)),Q!==void 0){const tt=Q.normalized,rt=Q.itemSize,wt=t.get(Q);if(wt===void 0)continue;const $t=wt.buffer,X=wt.type,nt=wt.bytesPerElement,gt=X===s.INT||X===s.UNSIGNED_INT||Q.gpuType===xc;if(Q.isInterleavedBufferAttribute){const I=Q.data,Z=I.stride,ot=Q.offset;if(I.isInstancedInterleavedBuffer){for(let lt=0;lt<z.locationSize;lt++)d(z.location+lt,I.meshPerAttribute);y.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=I.meshPerAttribute*I.count)}else for(let lt=0;lt<z.locationSize;lt++)g(z.location+lt);s.bindBuffer(s.ARRAY_BUFFER,$t);for(let lt=0;lt<z.locationSize;lt++)v(z.location+lt,rt/z.locationSize,X,tt,Z*nt,(ot+rt/z.locationSize*lt)*nt,gt)}else{if(Q.isInstancedBufferAttribute){for(let I=0;I<z.locationSize;I++)d(z.location+I,Q.meshPerAttribute);y.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let I=0;I<z.locationSize;I++)g(z.location+I);s.bindBuffer(s.ARRAY_BUFFER,$t);for(let I=0;I<z.locationSize;I++)v(z.location+I,rt/z.locationSize,X,tt,rt*nt,rt/z.locationSize*I*nt,gt)}}else if(W!==void 0){const tt=W[Y];if(tt!==void 0)switch(tt.length){case 2:s.vertexAttrib2fv(z.location,tt);break;case 3:s.vertexAttrib3fv(z.location,tt);break;case 4:s.vertexAttrib4fv(z.location,tt);break;default:s.vertexAttrib1fv(z.location,tt)}}}}M()}function A(){R();for(const y in n){const P=n[y];for(const N in P){const O=P[N];for(const B in O)h(O[B].object),delete O[B];delete P[N]}delete n[y]}}function E(y){if(n[y.id]===void 0)return;const P=n[y.id];for(const N in P){const O=P[N];for(const B in O)h(O[B].object),delete O[B];delete P[N]}delete n[y.id]}function w(y){for(const P in n){const N=n[P];if(N[y.id]===void 0)continue;const O=N[y.id];for(const B in O)h(O[B].object),delete O[B];delete N[y.id]}}function R(){b(),o=!0,r!==i&&(r=i,l(r.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:R,resetDefaultState:b,dispose:A,releaseStatesOfGeometry:E,releaseStatesOfProgram:w,initAttributes:_,enableAttribute:g,disableUnusedAttributes:M}}function Dg(s,t,e){let n;function i(l){n=l}function r(l,h){s.drawArrays(n,l,h),e.update(h,n,1)}function o(l,h,u){u!==0&&(s.drawArraysInstanced(n,l,h,u),e.update(h,n,u))}function a(l,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let p=0;for(let m=0;m<u;m++)p+=h[m];e.update(p,n,1)}function c(l,h,u,f){if(u===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<l.length;m++)o(l[m],h[m],f[m]);else{p.multiDrawArraysInstancedWEBGL(n,l,0,h,0,f,0,u);let m=0;for(let _=0;_<u;_++)m+=h[_]*f[_];e.update(m,n,1)}}this.setMode=i,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function Ug(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const w=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(w){return!(w!==yn&&n.convert(w)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(w){const R=w===js&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(w!==Vn&&n.convert(w)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&w!==En&&!R)}function c(w){if(w==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const u=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),d=s.getParameter(s.MAX_VERTEX_ATTRIBS),M=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),v=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),A=m>0,E=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:g,maxAttributes:d,maxVertexUniforms:M,maxVaryings:v,maxFragmentUniforms:x,vertexTextures:A,maxSamples:E}}function Ng(s){const t=this;let e=null,n=0,i=!1,r=!1;const o=new _i,a=new Vt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const p=u.length!==0||f||n!==0||i;return i=f,n=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,p){const m=u.clippingPlanes,_=u.clipIntersection,g=u.clipShadows,d=s.get(u);if(!i||m===null||m.length===0||r&&!g)r?h(null):l();else{const M=r?0:n,v=M*4;let x=d.clippingState||null;c.value=x,x=h(m,f,v,p);for(let A=0;A!==v;++A)x[A]=e[A];d.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,p,m){const _=u!==null?u.length:0;let g=null;if(_!==0){if(g=c.value,m!==!0||g===null){const d=p+_*4,M=f.matrixWorldInverse;a.getNormalMatrix(M),(g===null||g.length<d)&&(g=new Float32Array(d));for(let v=0,x=p;v!==_;++v,x+=4)o.copy(u[v]).applyMatrix4(M,a),o.normal.toArray(g,x),g[x+3]=o.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function Og(s){let t=new WeakMap;function e(o,a){return a===wa?o.mapping=ls:a===Ca&&(o.mapping=hs),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===wa||a===Ca)if(t.has(o)){const c=t.get(o).texture;return e(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new qp(c.height);return l.fromEquirectangularTexture(s,o),t.set(o,l),o.addEventListener("dispose",i),e(l.texture,o.mapping)}else return null}}return o}function i(o){const a=o.target;a.removeEventListener("dispose",i);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class Qu extends Ku{constructor(t=-1,e=1,n=1,i=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=i+e,c=i-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const ns=4,Bl=[.125,.215,.35,.446,.526,.582],Mi=20,Go=new Qu,Vl=new kt;let Wo=null,Xo=0,$o=0,qo=!1;const vi=(1+Math.sqrt(5))/2,Yi=1/vi,Hl=[new L(-vi,Yi,0),new L(vi,Yi,0),new L(-Yi,0,vi),new L(Yi,0,vi),new L(0,vi,-Yi),new L(0,vi,Yi),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)];class Gl{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100){Wo=this._renderer.getRenderTarget(),Xo=this._renderer.getActiveCubeFace(),$o=this._renderer.getActiveMipmapLevel(),qo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,i,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=$l(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Xl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Wo,Xo,$o),this._renderer.xr.enabled=qo,t.scissorTest=!1,yr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ls||t.mapping===hs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Wo=this._renderer.getRenderTarget(),Xo=this._renderer.getActiveCubeFace(),$o=this._renderer.getActiveMipmapLevel(),qo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Tn,minFilter:Tn,generateMipmaps:!1,type:js,format:yn,colorSpace:ms,depthBuffer:!1},i=Wl(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Wl(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Fg(r)),this._blurMaterial=kg(r,t,e)}return i}_compileMaterial(t){const e=new It(this._lodPlanes[0],t);this._renderer.compile(e,Go)}_sceneToCubeUV(t,e,n,i){const a=new je(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(Vl),h.toneMapping=oi,h.autoClear=!1;const p=new en({name:"PMREM.Background",side:We,depthWrite:!1,depthTest:!1}),m=new It(new Ae,p);let _=!1;const g=t.background;g?g.isColor&&(p.color.copy(g),t.background=null,_=!0):(p.color.copy(Vl),_=!0);for(let d=0;d<6;d++){const M=d%3;M===0?(a.up.set(0,c[d],0),a.lookAt(l[d],0,0)):M===1?(a.up.set(0,0,c[d]),a.lookAt(0,l[d],0)):(a.up.set(0,c[d],0),a.lookAt(0,0,l[d]));const v=this._cubeSize;yr(i,M*v,d>2?v:0,v,v),h.setRenderTarget(i),_&&h.render(m,a),h.render(t,a)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=f,h.autoClear=u,t.background=g}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===ls||t.mapping===hs;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=$l()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Xl());const r=i?this._cubemapMaterial:this._equirectMaterial,o=new It(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const c=this._cubeSize;yr(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,Go)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Hl[(i-r-1)%Hl.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,i,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,i,"latitudinal",r),this._halfBlur(o,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new It(this._lodPlanes[i],l),f=l.uniforms,p=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Mi-1),_=r/m,g=isFinite(r)?1+Math.floor(h*_):Mi;g>Mi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Mi}`);const d=[];let M=0;for(let w=0;w<Mi;++w){const R=w/_,b=Math.exp(-R*R/2);d.push(b),w===0?M+=b:w<g&&(M+=2*b)}for(let w=0;w<d.length;w++)d[w]=d[w]/M;f.envMap.value=t.texture,f.samples.value=g,f.weights.value=d,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);const{_lodMax:v}=this;f.dTheta.value=m,f.mipInt.value=v-n;const x=this._sizeLods[i],A=3*x*(i>v-ns?i-v+ns:0),E=4*(this._cubeSize-x);yr(e,A,E,3*x,2*x),c.setRenderTarget(e),c.render(u,Go)}}function Fg(s){const t=[],e=[],n=[];let i=s;const r=s-ns+1+Bl.length;for(let o=0;o<r;o++){const a=Math.pow(2,i);e.push(a);let c=1/a;o>s-ns?c=Bl[o-s+ns-1]:o===0&&(c=0),n.push(c);const l=1/(a-2),h=-l,u=1+l,f=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,m=6,_=3,g=2,d=1,M=new Float32Array(_*m*p),v=new Float32Array(g*m*p),x=new Float32Array(d*m*p);for(let E=0;E<p;E++){const w=E%3*2/3-1,R=E>2?0:-1,b=[w,R,0,w+2/3,R,0,w+2/3,R+1,0,w,R,0,w+2/3,R+1,0,w,R+1,0];M.set(b,_*m*E),v.set(f,g*m*E);const y=[E,E,E,E,E,E];x.set(y,d*m*E)}const A=new Re;A.setAttribute("position",new Ke(M,_)),A.setAttribute("uv",new Ke(v,g)),A.setAttribute("faceIndex",new Ke(x,d)),t.push(A),i>ns&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Wl(s,t,e){const n=new Ai(s,t,e);return n.texture.mapping=co,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function yr(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function kg(s,t,e){const n=new Float32Array(Mi),i=new L(0,1,0);return new Hn({name:"SphericalGaussianBlur",defines:{n:Mi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Ac(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ri,depthTest:!1,depthWrite:!1})}function Xl(){return new Hn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ac(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ri,depthTest:!1,depthWrite:!1})}function $l(){return new Hn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ac(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ri,depthTest:!1,depthWrite:!1})}function Ac(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function zg(s){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===wa||c===Ca,h=c===ls||c===hs;if(l||h){let u=t.get(a);const f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new Gl(s)),u=l?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{const p=a.image;return l&&p&&p.height>0||h&&p&&i(p)?(e===null&&(e=new Gl(s)),u=l?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function i(a){let c=0;const l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function Bg(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&ks("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Vg(s,t,e,n){const i={},r=new WeakMap;function o(u){const f=u.target;f.index!==null&&t.remove(f.index);for(const m in f.attributes)t.remove(f.attributes[m]);for(const m in f.morphAttributes){const _=f.morphAttributes[m];for(let g=0,d=_.length;g<d;g++)t.remove(_[g])}f.removeEventListener("dispose",o),delete i[f.id];const p=r.get(f);p&&(t.remove(p),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(u,f){return i[f.id]===!0||(f.addEventListener("dispose",o),i[f.id]=!0,e.memory.geometries++),f}function c(u){const f=u.attributes;for(const m in f)t.update(f[m],s.ARRAY_BUFFER);const p=u.morphAttributes;for(const m in p){const _=p[m];for(let g=0,d=_.length;g<d;g++)t.update(_[g],s.ARRAY_BUFFER)}}function l(u){const f=[],p=u.index,m=u.attributes.position;let _=0;if(p!==null){const M=p.array;_=p.version;for(let v=0,x=M.length;v<x;v+=3){const A=M[v+0],E=M[v+1],w=M[v+2];f.push(A,E,E,w,w,A)}}else if(m!==void 0){const M=m.array;_=m.version;for(let v=0,x=M.length/3-1;v<x;v+=3){const A=v+0,E=v+1,w=v+2;f.push(A,E,E,w,w,A)}}else return;const g=new(Hu(f)?Yu:qu)(f,1);g.version=_;const d=r.get(u);d&&t.remove(d),r.set(u,g)}function h(u){const f=r.get(u);if(f){const p=u.index;p!==null&&f.version<p.version&&l(u)}else l(u);return r.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function Hg(s,t,e){let n;function i(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,p){s.drawElements(n,p,r,f*o),e.update(p,n,1)}function l(f,p,m){m!==0&&(s.drawElementsInstanced(n,p,r,f*o,m),e.update(p,n,m))}function h(f,p,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,f,0,m);let g=0;for(let d=0;d<m;d++)g+=p[d];e.update(g,n,1)}function u(f,p,m,_){if(m===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let d=0;d<f.length;d++)l(f[d]/o,p[d],_[d]);else{g.multiDrawElementsInstancedWEBGL(n,p,0,r,f,0,_,0,m);let d=0;for(let M=0;M<m;M++)d+=p[M]*_[M];e.update(d,n,1)}}this.setMode=i,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Gg(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case s.TRIANGLES:e.triangles+=a*(r/3);break;case s.LINES:e.lines+=a*(r/2);break;case s.LINE_STRIP:e.lines+=a*(r-1);break;case s.LINE_LOOP:e.lines+=a*r;break;case s.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Wg(s,t,e){const n=new WeakMap,i=new oe;function r(o,a,c){const l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let f=n.get(a);if(f===void 0||f.count!==u){let y=function(){R.dispose(),n.delete(a),a.removeEventListener("dispose",y)};var p=y;f!==void 0&&f.texture.dispose();const m=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,d=a.morphAttributes.position||[],M=a.morphAttributes.normal||[],v=a.morphAttributes.color||[];let x=0;m===!0&&(x=1),_===!0&&(x=2),g===!0&&(x=3);let A=a.attributes.position.count*x,E=1;A>t.maxTextureSize&&(E=Math.ceil(A/t.maxTextureSize),A=t.maxTextureSize);const w=new Float32Array(A*E*4*u),R=new Wu(w,A,E,u);R.type=En,R.needsUpdate=!0;const b=x*4;for(let P=0;P<u;P++){const N=d[P],O=M[P],B=v[P],q=A*E*4*P;for(let W=0;W<N.count;W++){const Y=W*b;m===!0&&(i.fromBufferAttribute(N,W),w[q+Y+0]=i.x,w[q+Y+1]=i.y,w[q+Y+2]=i.z,w[q+Y+3]=0),_===!0&&(i.fromBufferAttribute(O,W),w[q+Y+4]=i.x,w[q+Y+5]=i.y,w[q+Y+6]=i.z,w[q+Y+7]=0),g===!0&&(i.fromBufferAttribute(B,W),w[q+Y+8]=i.x,w[q+Y+9]=i.y,w[q+Y+10]=i.z,w[q+Y+11]=B.itemSize===4?i.w:1)}}f={count:u,texture:R,size:new Ft(A,E)},n.set(a,f),a.addEventListener("dispose",y)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(s,"morphTexture",o.morphTexture,e);else{let m=0;for(let g=0;g<l.length;g++)m+=l[g];const _=a.morphTargetsRelative?1:1-m;c.getUniforms().setValue(s,"morphTargetBaseInfluence",_),c.getUniforms().setValue(s,"morphTargetInfluences",l)}c.getUniforms().setValue(s,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(s,"morphTargetsTextureSize",f.size)}return{update:r}}function Xg(s,t,e,n){let i=new WeakMap;function r(c){const l=n.render.frame,h=c.geometry,u=t.get(c,h);if(i.get(u)!==l&&(t.update(u),i.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),i.get(c)!==l&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),i.set(c,l))),c.isSkinnedMesh){const f=c.skeleton;i.get(f)!==l&&(f.update(),i.set(f,l))}return u}function o(){i=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}class tf extends Fe{constructor(t,e,n,i,r,o,a,c,l,h=os){if(h!==os&&h!==fs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===os&&(n=Ci),n===void 0&&h===fs&&(n=us),super(null,i,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:sn,this.minFilter=c!==void 0?c:sn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const ef=new Fe,ql=new tf(1,1),nf=new Wu,sf=new Lp,rf=new Ju,Yl=[],jl=[],Kl=new Float32Array(16),Jl=new Float32Array(9),Zl=new Float32Array(4);function vs(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=Yl[i];if(r===void 0&&(r=new Float32Array(i),Yl[i]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,s[o].toArray(r,a)}return r}function Te(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Ee(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function ho(s,t){let e=jl[t];e===void 0&&(e=new Int32Array(t),jl[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function $g(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function qg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;s.uniform2fv(this.addr,t),Ee(e,t)}}function Yg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Te(e,t))return;s.uniform3fv(this.addr,t),Ee(e,t)}}function jg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;s.uniform4fv(this.addr,t),Ee(e,t)}}function Kg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ee(e,t)}else{if(Te(e,n))return;Zl.set(n),s.uniformMatrix2fv(this.addr,!1,Zl),Ee(e,n)}}function Jg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ee(e,t)}else{if(Te(e,n))return;Jl.set(n),s.uniformMatrix3fv(this.addr,!1,Jl),Ee(e,n)}}function Zg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ee(e,t)}else{if(Te(e,n))return;Kl.set(n),s.uniformMatrix4fv(this.addr,!1,Kl),Ee(e,n)}}function Qg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function t_(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;s.uniform2iv(this.addr,t),Ee(e,t)}}function e_(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;s.uniform3iv(this.addr,t),Ee(e,t)}}function n_(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;s.uniform4iv(this.addr,t),Ee(e,t)}}function i_(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function s_(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;s.uniform2uiv(this.addr,t),Ee(e,t)}}function r_(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;s.uniform3uiv(this.addr,t),Ee(e,t)}}function o_(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;s.uniform4uiv(this.addr,t),Ee(e,t)}}function a_(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(ql.compareFunction=Vu,r=ql):r=ef,e.setTexture2D(t||r,i)}function c_(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||sf,i)}function l_(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||rf,i)}function h_(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||nf,i)}function u_(s){switch(s){case 5126:return $g;case 35664:return qg;case 35665:return Yg;case 35666:return jg;case 35674:return Kg;case 35675:return Jg;case 35676:return Zg;case 5124:case 35670:return Qg;case 35667:case 35671:return t_;case 35668:case 35672:return e_;case 35669:case 35673:return n_;case 5125:return i_;case 36294:return s_;case 36295:return r_;case 36296:return o_;case 35678:case 36198:case 36298:case 36306:case 35682:return a_;case 35679:case 36299:case 36307:return c_;case 35680:case 36300:case 36308:case 36293:return l_;case 36289:case 36303:case 36311:case 36292:return h_}}function f_(s,t){s.uniform1fv(this.addr,t)}function d_(s,t){const e=vs(t,this.size,2);s.uniform2fv(this.addr,e)}function p_(s,t){const e=vs(t,this.size,3);s.uniform3fv(this.addr,e)}function m_(s,t){const e=vs(t,this.size,4);s.uniform4fv(this.addr,e)}function g_(s,t){const e=vs(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function __(s,t){const e=vs(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function v_(s,t){const e=vs(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function x_(s,t){s.uniform1iv(this.addr,t)}function y_(s,t){s.uniform2iv(this.addr,t)}function M_(s,t){s.uniform3iv(this.addr,t)}function S_(s,t){s.uniform4iv(this.addr,t)}function b_(s,t){s.uniform1uiv(this.addr,t)}function T_(s,t){s.uniform2uiv(this.addr,t)}function E_(s,t){s.uniform3uiv(this.addr,t)}function w_(s,t){s.uniform4uiv(this.addr,t)}function C_(s,t,e){const n=this.cache,i=t.length,r=ho(e,i);Te(n,r)||(s.uniform1iv(this.addr,r),Ee(n,r));for(let o=0;o!==i;++o)e.setTexture2D(t[o]||ef,r[o])}function A_(s,t,e){const n=this.cache,i=t.length,r=ho(e,i);Te(n,r)||(s.uniform1iv(this.addr,r),Ee(n,r));for(let o=0;o!==i;++o)e.setTexture3D(t[o]||sf,r[o])}function R_(s,t,e){const n=this.cache,i=t.length,r=ho(e,i);Te(n,r)||(s.uniform1iv(this.addr,r),Ee(n,r));for(let o=0;o!==i;++o)e.setTextureCube(t[o]||rf,r[o])}function P_(s,t,e){const n=this.cache,i=t.length,r=ho(e,i);Te(n,r)||(s.uniform1iv(this.addr,r),Ee(n,r));for(let o=0;o!==i;++o)e.setTexture2DArray(t[o]||nf,r[o])}function L_(s){switch(s){case 5126:return f_;case 35664:return d_;case 35665:return p_;case 35666:return m_;case 35674:return g_;case 35675:return __;case 35676:return v_;case 5124:case 35670:return x_;case 35667:case 35671:return y_;case 35668:case 35672:return M_;case 35669:case 35673:return S_;case 5125:return b_;case 36294:return T_;case 36295:return E_;case 36296:return w_;case 35678:case 36198:case 36298:case 36306:case 35682:return C_;case 35679:case 36299:case 36307:return A_;case 35680:case 36300:case 36308:case 36293:return R_;case 36289:case 36303:case 36311:case 36292:return P_}}class I_{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=u_(e.type)}}class D_{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=L_(e.type)}}class U_{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,o=i.length;r!==o;++r){const a=i[r];a.setValue(t,e[a.id],n)}}}const Yo=/(\w+)(\])?(\[|\.)?/g;function Ql(s,t){s.seq.push(t),s.map[t.id]=t}function N_(s,t,e){const n=s.name,i=n.length;for(Yo.lastIndex=0;;){const r=Yo.exec(n),o=Yo.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===i){Ql(e,l===void 0?new I_(a,s,t):new D_(a,s,t));break}else{let u=e.map[a];u===void 0&&(u=new U_(a),Ql(e,u)),e=u}}}class $r{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=t.getActiveUniform(e,i),o=t.getUniformLocation(e,r.name);N_(r,o,this)}}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,o=e.length;r!==o;++r){const a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const o=t[i];o.id in e&&n.push(o)}return n}}function th(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const O_=37297;let F_=0;function k_(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=i;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const eh=new Vt;function z_(s){Kt._getMatrix(eh,Kt.workingColorSpace,s);const t=`mat3( ${eh.elements.map(e=>e.toFixed(4))} )`;switch(Kt.getTransfer(s)){case lo:return[t,"LinearTransferOETF"];case re:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function nh(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+k_(s.getShaderSource(t),o)}else return i}function B_(s,t){const e=z_(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function V_(s,t){let e;switch(t){case Gd:e="Linear";break;case Wd:e="Reinhard";break;case Xd:e="Cineon";break;case Ru:e="ACESFilmic";break;case qd:e="AgX";break;case Yd:e="Neutral";break;case $d:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Mr=new L;function H_(){Kt.getLuminanceCoefficients(Mr);const s=Mr.x.toFixed(4),t=Mr.y.toFixed(4),e=Mr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function G_(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(zs).join(`
`)}function W_(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function X_(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),o=r.name;let a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:s.getAttribLocation(t,o),locationSize:a}}return e}function zs(s){return s!==""}function ih(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function sh(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const $_=/^[ \t]*#include +<([\w\d./]+)>/gm;function nc(s){return s.replace($_,Y_)}const q_=new Map;function Y_(s,t){let e=Wt[t];if(e===void 0){const n=q_.get(t);if(n!==void 0)e=Wt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return nc(e)}const j_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function rh(s){return s.replace(j_,K_)}function K_(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function oh(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function J_(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===_c?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===Au?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===On&&(t="SHADOWMAP_TYPE_VSM"),t}function Z_(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case ls:case hs:t="ENVMAP_TYPE_CUBE";break;case co:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Q_(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case hs:t="ENVMAP_MODE_REFRACTION";break}return t}function tv(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case vc:t="ENVMAP_BLENDING_MULTIPLY";break;case Vd:t="ENVMAP_BLENDING_MIX";break;case Hd:t="ENVMAP_BLENDING_ADD";break}return t}function ev(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function nv(s,t,e,n){const i=s.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const c=J_(e),l=Z_(e),h=Q_(e),u=tv(e),f=ev(e),p=G_(e),m=W_(r),_=i.createProgram();let g,d,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(zs).join(`
`),g.length>0&&(g+=`
`),d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(zs).join(`
`),d.length>0&&(d+=`
`)):(g=[oh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(zs).join(`
`),d=[oh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==oi?"#define TONE_MAPPING":"",e.toneMapping!==oi?Wt.tonemapping_pars_fragment:"",e.toneMapping!==oi?V_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Wt.colorspace_pars_fragment,B_("linearToOutputTexel",e.outputColorSpace),H_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(zs).join(`
`)),o=nc(o),o=ih(o,e),o=sh(o,e),a=nc(a),a=ih(a,e),a=sh(a,e),o=rh(o),a=rh(a),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,d=["#define varying in",e.glslVersion===vl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===vl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const v=M+g+o,x=M+d+a,A=th(i,i.VERTEX_SHADER,v),E=th(i,i.FRAGMENT_SHADER,x);i.attachShader(_,A),i.attachShader(_,E),e.index0AttributeName!==void 0?i.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(_,0,"position"),i.linkProgram(_);function w(P){if(s.debug.checkShaderErrors){const N=i.getProgramInfoLog(_).trim(),O=i.getShaderInfoLog(A).trim(),B=i.getShaderInfoLog(E).trim();let q=!0,W=!0;if(i.getProgramParameter(_,i.LINK_STATUS)===!1)if(q=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,_,A,E);else{const Y=nh(i,A,"vertex"),z=nh(i,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(_,i.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+N+`
`+Y+`
`+z)}else N!==""?console.warn("THREE.WebGLProgram: Program Info Log:",N):(O===""||B==="")&&(W=!1);W&&(P.diagnostics={runnable:q,programLog:N,vertexShader:{log:O,prefix:g},fragmentShader:{log:B,prefix:d}})}i.deleteShader(A),i.deleteShader(E),R=new $r(i,_),b=X_(i,_)}let R;this.getUniforms=function(){return R===void 0&&w(this),R};let b;this.getAttributes=function(){return b===void 0&&w(this),b};let y=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=i.getProgramParameter(_,O_)),y},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=F_++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=A,this.fragmentShader=E,this}let iv=0;class sv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(i)===!1&&(o.add(i),i.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new rv(t),e.set(t,n)),n}}class rv{constructor(t){this.id=iv++,this.code=t,this.usedTimes=0}}function ov(s,t,e,n,i,r,o){const a=new Xu,c=new sv,l=new Set,h=[],u=i.logarithmicDepthBuffer,f=i.vertexTextures;let p=i.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(b){return l.add(b),b===0?"uv":`uv${b}`}function g(b,y,P,N,O){const B=N.fog,q=O.geometry,W=b.isMeshStandardMaterial?N.environment:null,Y=(b.isMeshStandardMaterial?e:t).get(b.envMap||W),z=Y&&Y.mapping===co?Y.image.height:null,Q=m[b.type];b.precision!==null&&(p=i.getMaxPrecision(b.precision),p!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",p,"instead."));const tt=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,rt=tt!==void 0?tt.length:0;let wt=0;q.morphAttributes.position!==void 0&&(wt=1),q.morphAttributes.normal!==void 0&&(wt=2),q.morphAttributes.color!==void 0&&(wt=3);let $t,X,nt,gt;if(Q){const ee=bn[Q];$t=ee.vertexShader,X=ee.fragmentShader}else $t=b.vertexShader,X=b.fragmentShader,c.update(b),nt=c.getVertexShaderID(b),gt=c.getFragmentShaderID(b);const I=s.getRenderTarget(),Z=s.state.buffers.depth.getReversed(),ot=O.isInstancedMesh===!0,lt=O.isBatchedMesh===!0,Pt=!!b.map,Ut=!!b.matcap,ie=!!Y,U=!!b.aoMap,Pe=!!b.lightMap,Ht=!!b.bumpMap,qt=!!b.normalMap,At=!!b.displacementMap,he=!!b.emissiveMap,Ct=!!b.metalnessMap,C=!!b.roughnessMap,S=b.anisotropy>0,V=b.clearcoat>0,K=b.dispersion>0,et=b.iridescence>0,j=b.sheen>0,Tt=b.transmission>0,ht=S&&!!b.anisotropyMap,mt=V&&!!b.clearcoatMap,jt=V&&!!b.clearcoatNormalMap,it=V&&!!b.clearcoatRoughnessMap,_t=et&&!!b.iridescenceMap,Lt=et&&!!b.iridescenceThicknessMap,Nt=j&&!!b.sheenColorMap,vt=j&&!!b.sheenRoughnessMap,Yt=!!b.specularMap,Gt=!!b.specularColorMap,ce=!!b.specularIntensityMap,D=Tt&&!!b.transmissionMap,ct=Tt&&!!b.thicknessMap,$=!!b.gradientMap,J=!!b.alphaMap,dt=b.alphaTest>0,ut=!!b.alphaHash,zt=!!b.extensions;let me=oi;b.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(me=s.toneMapping);const Le={shaderID:Q,shaderType:b.type,shaderName:b.name,vertexShader:$t,fragmentShader:X,defines:b.defines,customVertexShaderID:nt,customFragmentShaderID:gt,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:p,batching:lt,batchingColor:lt&&O._colorsTexture!==null,instancing:ot,instancingColor:ot&&O.instanceColor!==null,instancingMorph:ot&&O.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:I===null?s.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:ms,alphaToCoverage:!!b.alphaToCoverage,map:Pt,matcap:Ut,envMap:ie,envMapMode:ie&&Y.mapping,envMapCubeUVHeight:z,aoMap:U,lightMap:Pe,bumpMap:Ht,normalMap:qt,displacementMap:f&&At,emissiveMap:he,normalMapObjectSpace:qt&&b.normalMapType===Zd,normalMapTangentSpace:qt&&b.normalMapType===Bu,metalnessMap:Ct,roughnessMap:C,anisotropy:S,anisotropyMap:ht,clearcoat:V,clearcoatMap:mt,clearcoatNormalMap:jt,clearcoatRoughnessMap:it,dispersion:K,iridescence:et,iridescenceMap:_t,iridescenceThicknessMap:Lt,sheen:j,sheenColorMap:Nt,sheenRoughnessMap:vt,specularMap:Yt,specularColorMap:Gt,specularIntensityMap:ce,transmission:Tt,transmissionMap:D,thicknessMap:ct,gradientMap:$,opaque:b.transparent===!1&&b.blending===rs&&b.alphaToCoverage===!1,alphaMap:J,alphaTest:dt,alphaHash:ut,combine:b.combine,mapUv:Pt&&_(b.map.channel),aoMapUv:U&&_(b.aoMap.channel),lightMapUv:Pe&&_(b.lightMap.channel),bumpMapUv:Ht&&_(b.bumpMap.channel),normalMapUv:qt&&_(b.normalMap.channel),displacementMapUv:At&&_(b.displacementMap.channel),emissiveMapUv:he&&_(b.emissiveMap.channel),metalnessMapUv:Ct&&_(b.metalnessMap.channel),roughnessMapUv:C&&_(b.roughnessMap.channel),anisotropyMapUv:ht&&_(b.anisotropyMap.channel),clearcoatMapUv:mt&&_(b.clearcoatMap.channel),clearcoatNormalMapUv:jt&&_(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:it&&_(b.clearcoatRoughnessMap.channel),iridescenceMapUv:_t&&_(b.iridescenceMap.channel),iridescenceThicknessMapUv:Lt&&_(b.iridescenceThicknessMap.channel),sheenColorMapUv:Nt&&_(b.sheenColorMap.channel),sheenRoughnessMapUv:vt&&_(b.sheenRoughnessMap.channel),specularMapUv:Yt&&_(b.specularMap.channel),specularColorMapUv:Gt&&_(b.specularColorMap.channel),specularIntensityMapUv:ce&&_(b.specularIntensityMap.channel),transmissionMapUv:D&&_(b.transmissionMap.channel),thicknessMapUv:ct&&_(b.thicknessMap.channel),alphaMapUv:J&&_(b.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(qt||S),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!q.attributes.uv&&(Pt||J),fog:!!B,useFog:b.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Z,skinning:O.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:rt,morphTextureStride:wt,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:b.dithering,shadowMapEnabled:s.shadowMap.enabled&&P.length>0,shadowMapType:s.shadowMap.type,toneMapping:me,decodeVideoTexture:Pt&&b.map.isVideoTexture===!0&&Kt.getTransfer(b.map.colorSpace)===re,decodeVideoTextureEmissive:he&&b.emissiveMap.isVideoTexture===!0&&Kt.getTransfer(b.emissiveMap.colorSpace)===re,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===cn,flipSided:b.side===We,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:zt&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(zt&&b.extensions.multiDraw===!0||lt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Le.vertexUv1s=l.has(1),Le.vertexUv2s=l.has(2),Le.vertexUv3s=l.has(3),l.clear(),Le}function d(b){const y=[];if(b.shaderID?y.push(b.shaderID):(y.push(b.customVertexShaderID),y.push(b.customFragmentShaderID)),b.defines!==void 0)for(const P in b.defines)y.push(P),y.push(b.defines[P]);return b.isRawShaderMaterial===!1&&(M(y,b),v(y,b),y.push(s.outputColorSpace)),y.push(b.customProgramCacheKey),y.join()}function M(b,y){b.push(y.precision),b.push(y.outputColorSpace),b.push(y.envMapMode),b.push(y.envMapCubeUVHeight),b.push(y.mapUv),b.push(y.alphaMapUv),b.push(y.lightMapUv),b.push(y.aoMapUv),b.push(y.bumpMapUv),b.push(y.normalMapUv),b.push(y.displacementMapUv),b.push(y.emissiveMapUv),b.push(y.metalnessMapUv),b.push(y.roughnessMapUv),b.push(y.anisotropyMapUv),b.push(y.clearcoatMapUv),b.push(y.clearcoatNormalMapUv),b.push(y.clearcoatRoughnessMapUv),b.push(y.iridescenceMapUv),b.push(y.iridescenceThicknessMapUv),b.push(y.sheenColorMapUv),b.push(y.sheenRoughnessMapUv),b.push(y.specularMapUv),b.push(y.specularColorMapUv),b.push(y.specularIntensityMapUv),b.push(y.transmissionMapUv),b.push(y.thicknessMapUv),b.push(y.combine),b.push(y.fogExp2),b.push(y.sizeAttenuation),b.push(y.morphTargetsCount),b.push(y.morphAttributeCount),b.push(y.numDirLights),b.push(y.numPointLights),b.push(y.numSpotLights),b.push(y.numSpotLightMaps),b.push(y.numHemiLights),b.push(y.numRectAreaLights),b.push(y.numDirLightShadows),b.push(y.numPointLightShadows),b.push(y.numSpotLightShadows),b.push(y.numSpotLightShadowsWithMaps),b.push(y.numLightProbes),b.push(y.shadowMapType),b.push(y.toneMapping),b.push(y.numClippingPlanes),b.push(y.numClipIntersection),b.push(y.depthPacking)}function v(b,y){a.disableAll(),y.supportsVertexTextures&&a.enable(0),y.instancing&&a.enable(1),y.instancingColor&&a.enable(2),y.instancingMorph&&a.enable(3),y.matcap&&a.enable(4),y.envMap&&a.enable(5),y.normalMapObjectSpace&&a.enable(6),y.normalMapTangentSpace&&a.enable(7),y.clearcoat&&a.enable(8),y.iridescence&&a.enable(9),y.alphaTest&&a.enable(10),y.vertexColors&&a.enable(11),y.vertexAlphas&&a.enable(12),y.vertexUv1s&&a.enable(13),y.vertexUv2s&&a.enable(14),y.vertexUv3s&&a.enable(15),y.vertexTangents&&a.enable(16),y.anisotropy&&a.enable(17),y.alphaHash&&a.enable(18),y.batching&&a.enable(19),y.dispersion&&a.enable(20),y.batchingColor&&a.enable(21),b.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reverseDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.decodeVideoTextureEmissive&&a.enable(20),y.alphaToCoverage&&a.enable(21),b.push(a.mask)}function x(b){const y=m[b.type];let P;if(y){const N=bn[y];P=Gp.clone(N.uniforms)}else P=b.uniforms;return P}function A(b,y){let P;for(let N=0,O=h.length;N<O;N++){const B=h[N];if(B.cacheKey===y){P=B,++P.usedTimes;break}}return P===void 0&&(P=new nv(s,y,b,r),h.push(P)),P}function E(b){if(--b.usedTimes===0){const y=h.indexOf(b);h[y]=h[h.length-1],h.pop(),b.destroy()}}function w(b){c.remove(b)}function R(){c.dispose()}return{getParameters:g,getProgramCacheKey:d,getUniforms:x,acquireProgram:A,releaseProgram:E,releaseShaderCache:w,programs:h,dispose:R}}function av(){let s=new WeakMap;function t(o){return s.has(o)}function e(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function n(o){s.delete(o)}function i(o,a,c){s.get(o)[a]=c}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function cv(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function ah(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function ch(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function o(u,f,p,m,_,g){let d=s[t];return d===void 0?(d={id:u.id,object:u,geometry:f,material:p,groupOrder:m,renderOrder:u.renderOrder,z:_,group:g},s[t]=d):(d.id=u.id,d.object=u,d.geometry=f,d.material=p,d.groupOrder=m,d.renderOrder=u.renderOrder,d.z=_,d.group=g),t++,d}function a(u,f,p,m,_,g){const d=o(u,f,p,m,_,g);p.transmission>0?n.push(d):p.transparent===!0?i.push(d):e.push(d)}function c(u,f,p,m,_,g){const d=o(u,f,p,m,_,g);p.transmission>0?n.unshift(d):p.transparent===!0?i.unshift(d):e.unshift(d)}function l(u,f){e.length>1&&e.sort(u||cv),n.length>1&&n.sort(f||ah),i.length>1&&i.sort(f||ah)}function h(){for(let u=t,f=s.length;u<f;u++){const p=s[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:a,unshift:c,finish:h,sort:l}}function lv(){let s=new WeakMap;function t(n,i){const r=s.get(n);let o;return r===void 0?(o=new ch,s.set(n,[o])):i>=r.length?(o=new ch,r.push(o)):o=r[i],o}function e(){s=new WeakMap}return{get:t,dispose:e}}function hv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new kt};break;case"SpotLight":e={position:new L,direction:new L,color:new kt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new kt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new kt,groundColor:new kt};break;case"RectAreaLight":e={color:new kt,position:new L,halfWidth:new L,halfHeight:new L};break}return s[t.id]=e,e}}}function uv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ft};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ft};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ft,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let fv=0;function dv(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function pv(s){const t=new hv,e=uv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new L);const i=new L,r=new Zt,o=new Zt;function a(l){let h=0,u=0,f=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let p=0,m=0,_=0,g=0,d=0,M=0,v=0,x=0,A=0,E=0,w=0;l.sort(dv);for(let b=0,y=l.length;b<y;b++){const P=l[b],N=P.color,O=P.intensity,B=P.distance,q=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=N.r*O,u+=N.g*O,f+=N.b*O;else if(P.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(P.sh.coefficients[W],O);w++}else if(P.isDirectionalLight){const W=t.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const Y=P.shadow,z=e.get(P);z.shadowIntensity=Y.intensity,z.shadowBias=Y.bias,z.shadowNormalBias=Y.normalBias,z.shadowRadius=Y.radius,z.shadowMapSize=Y.mapSize,n.directionalShadow[p]=z,n.directionalShadowMap[p]=q,n.directionalShadowMatrix[p]=P.shadow.matrix,M++}n.directional[p]=W,p++}else if(P.isSpotLight){const W=t.get(P);W.position.setFromMatrixPosition(P.matrixWorld),W.color.copy(N).multiplyScalar(O),W.distance=B,W.coneCos=Math.cos(P.angle),W.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),W.decay=P.decay,n.spot[_]=W;const Y=P.shadow;if(P.map&&(n.spotLightMap[A]=P.map,A++,Y.updateMatrices(P),P.castShadow&&E++),n.spotLightMatrix[_]=Y.matrix,P.castShadow){const z=e.get(P);z.shadowIntensity=Y.intensity,z.shadowBias=Y.bias,z.shadowNormalBias=Y.normalBias,z.shadowRadius=Y.radius,z.shadowMapSize=Y.mapSize,n.spotShadow[_]=z,n.spotShadowMap[_]=q,x++}_++}else if(P.isRectAreaLight){const W=t.get(P);W.color.copy(N).multiplyScalar(O),W.halfWidth.set(P.width*.5,0,0),W.halfHeight.set(0,P.height*.5,0),n.rectArea[g]=W,g++}else if(P.isPointLight){const W=t.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),W.distance=P.distance,W.decay=P.decay,P.castShadow){const Y=P.shadow,z=e.get(P);z.shadowIntensity=Y.intensity,z.shadowBias=Y.bias,z.shadowNormalBias=Y.normalBias,z.shadowRadius=Y.radius,z.shadowMapSize=Y.mapSize,z.shadowCameraNear=Y.camera.near,z.shadowCameraFar=Y.camera.far,n.pointShadow[m]=z,n.pointShadowMap[m]=q,n.pointShadowMatrix[m]=P.shadow.matrix,v++}n.point[m]=W,m++}else if(P.isHemisphereLight){const W=t.get(P);W.skyColor.copy(P.color).multiplyScalar(O),W.groundColor.copy(P.groundColor).multiplyScalar(O),n.hemi[d]=W,d++}}g>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=at.LTC_FLOAT_1,n.rectAreaLTC2=at.LTC_FLOAT_2):(n.rectAreaLTC1=at.LTC_HALF_1,n.rectAreaLTC2=at.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;const R=n.hash;(R.directionalLength!==p||R.pointLength!==m||R.spotLength!==_||R.rectAreaLength!==g||R.hemiLength!==d||R.numDirectionalShadows!==M||R.numPointShadows!==v||R.numSpotShadows!==x||R.numSpotMaps!==A||R.numLightProbes!==w)&&(n.directional.length=p,n.spot.length=_,n.rectArea.length=g,n.point.length=m,n.hemi.length=d,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=x+A-E,n.spotLightMap.length=A,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=w,R.directionalLength=p,R.pointLength=m,R.spotLength=_,R.rectAreaLength=g,R.hemiLength=d,R.numDirectionalShadows=M,R.numPointShadows=v,R.numSpotShadows=x,R.numSpotMaps=A,R.numLightProbes=w,n.version=fv++)}function c(l,h){let u=0,f=0,p=0,m=0,_=0;const g=h.matrixWorldInverse;for(let d=0,M=l.length;d<M;d++){const v=l[d];if(v.isDirectionalLight){const x=n.directional[u];x.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(g),u++}else if(v.isSpotLight){const x=n.spot[p];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(g),x.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(g),p++}else if(v.isRectAreaLight){const x=n.rectArea[m];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(g),o.identity(),r.copy(v.matrixWorld),r.premultiply(g),o.extractRotation(r),x.halfWidth.set(v.width*.5,0,0),x.halfHeight.set(0,v.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),m++}else if(v.isPointLight){const x=n.point[f];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(g),f++}else if(v.isHemisphereLight){const x=n.hemi[_];x.direction.setFromMatrixPosition(v.matrixWorld),x.direction.transformDirection(g),_++}}}return{setup:a,setupView:c,state:n}}function lh(s){const t=new pv(s),e=[],n=[];function i(h){l.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function c(h){t.setupView(e,h)}const l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function mv(s){let t=new WeakMap;function e(i,r=0){const o=t.get(i);let a;return o===void 0?(a=new lh(s),t.set(i,[a])):r>=o.length?(a=new lh(s),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}class gv extends li{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Kd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class _v extends li{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const vv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,xv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function yv(s,t,e){let n=new Cc;const i=new Ft,r=new Ft,o=new oe,a=new gv({depthPacking:Jd}),c=new _v,l={},h=e.maxTextureSize,u={[ci]:We,[We]:ci,[cn]:cn},f=new Hn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ft},radius:{value:4}},vertexShader:vv,fragmentShader:xv}),p=f.clone();p.defines.HORIZONTAL_PASS=1;const m=new Re;m.setAttribute("position",new Ke(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new It(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=_c;let d=this.type;this.render=function(E,w,R){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||E.length===0)return;const b=s.getRenderTarget(),y=s.getActiveCubeFace(),P=s.getActiveMipmapLevel(),N=s.state;N.setBlending(ri),N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const O=d!==On&&this.type===On,B=d===On&&this.type!==On;for(let q=0,W=E.length;q<W;q++){const Y=E[q],z=Y.shadow;if(z===void 0){console.warn("THREE.WebGLShadowMap:",Y,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;i.copy(z.mapSize);const Q=z.getFrameExtents();if(i.multiply(Q),r.copy(z.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/Q.x),i.x=r.x*Q.x,z.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/Q.y),i.y=r.y*Q.y,z.mapSize.y=r.y)),z.map===null||O===!0||B===!0){const rt=this.type!==On?{minFilter:sn,magFilter:sn}:{};z.map!==null&&z.map.dispose(),z.map=new Ai(i.x,i.y,rt),z.map.texture.name=Y.name+".shadowMap",z.camera.updateProjectionMatrix()}s.setRenderTarget(z.map),s.clear();const tt=z.getViewportCount();for(let rt=0;rt<tt;rt++){const wt=z.getViewport(rt);o.set(r.x*wt.x,r.y*wt.y,r.x*wt.z,r.y*wt.w),N.viewport(o),z.updateMatrices(Y,rt),n=z.getFrustum(),x(w,R,z.camera,Y,this.type)}z.isPointLightShadow!==!0&&this.type===On&&M(z,R),z.needsUpdate=!1}d=this.type,g.needsUpdate=!1,s.setRenderTarget(b,y,P)};function M(E,w){const R=t.update(_);f.defines.VSM_SAMPLES!==E.blurSamples&&(f.defines.VSM_SAMPLES=E.blurSamples,p.defines.VSM_SAMPLES=E.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Ai(i.x,i.y)),f.uniforms.shadow_pass.value=E.map.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,s.setRenderTarget(E.mapPass),s.clear(),s.renderBufferDirect(w,null,R,f,_,null),p.uniforms.shadow_pass.value=E.mapPass.texture,p.uniforms.resolution.value=E.mapSize,p.uniforms.radius.value=E.radius,s.setRenderTarget(E.map),s.clear(),s.renderBufferDirect(w,null,R,p,_,null)}function v(E,w,R,b){let y=null;const P=R.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(P!==void 0)y=P;else if(y=R.isPointLight===!0?c:a,s.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0){const N=y.uuid,O=w.uuid;let B=l[N];B===void 0&&(B={},l[N]=B);let q=B[O];q===void 0&&(q=y.clone(),B[O]=q,w.addEventListener("dispose",A)),y=q}if(y.visible=w.visible,y.wireframe=w.wireframe,b===On?y.side=w.shadowSide!==null?w.shadowSide:w.side:y.side=w.shadowSide!==null?w.shadowSide:u[w.side],y.alphaMap=w.alphaMap,y.alphaTest=w.alphaTest,y.map=w.map,y.clipShadows=w.clipShadows,y.clippingPlanes=w.clippingPlanes,y.clipIntersection=w.clipIntersection,y.displacementMap=w.displacementMap,y.displacementScale=w.displacementScale,y.displacementBias=w.displacementBias,y.wireframeLinewidth=w.wireframeLinewidth,y.linewidth=w.linewidth,R.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const N=s.properties.get(y);N.light=R}return y}function x(E,w,R,b,y){if(E.visible===!1)return;if(E.layers.test(w.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&y===On)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,E.matrixWorld);const O=t.update(E),B=E.material;if(Array.isArray(B)){const q=O.groups;for(let W=0,Y=q.length;W<Y;W++){const z=q[W],Q=B[z.materialIndex];if(Q&&Q.visible){const tt=v(E,Q,b,y);E.onBeforeShadow(s,E,w,R,O,tt,z),s.renderBufferDirect(R,null,O,tt,E,z),E.onAfterShadow(s,E,w,R,O,tt,z)}}}else if(B.visible){const q=v(E,B,b,y);E.onBeforeShadow(s,E,w,R,O,q,null),s.renderBufferDirect(R,null,O,q,E,null),E.onAfterShadow(s,E,w,R,O,q,null)}}const N=E.children;for(let O=0,B=N.length;O<B;O++)x(N[O],w,R,b,y)}function A(E){E.target.removeEventListener("dispose",A);for(const R in l){const b=l[R],y=E.target.uuid;y in b&&(b[y].dispose(),delete b[y])}}}const Mv={[xa]:ya,[Ma]:Ta,[Sa]:Ea,[cs]:ba,[ya]:xa,[Ta]:Ma,[Ea]:Sa,[ba]:cs};function Sv(s,t){function e(){let D=!1;const ct=new oe;let $=null;const J=new oe(0,0,0,0);return{setMask:function(dt){$!==dt&&!D&&(s.colorMask(dt,dt,dt,dt),$=dt)},setLocked:function(dt){D=dt},setClear:function(dt,ut,zt,me,Le){Le===!0&&(dt*=me,ut*=me,zt*=me),ct.set(dt,ut,zt,me),J.equals(ct)===!1&&(s.clearColor(dt,ut,zt,me),J.copy(ct))},reset:function(){D=!1,$=null,J.set(-1,0,0,0)}}}function n(){let D=!1,ct=!1,$=null,J=null,dt=null;return{setReversed:function(ut){if(ct!==ut){const zt=t.get("EXT_clip_control");ct?zt.clipControlEXT(zt.LOWER_LEFT_EXT,zt.ZERO_TO_ONE_EXT):zt.clipControlEXT(zt.LOWER_LEFT_EXT,zt.NEGATIVE_ONE_TO_ONE_EXT);const me=dt;dt=null,this.setClear(me)}ct=ut},getReversed:function(){return ct},setTest:function(ut){ut?I(s.DEPTH_TEST):Z(s.DEPTH_TEST)},setMask:function(ut){$!==ut&&!D&&(s.depthMask(ut),$=ut)},setFunc:function(ut){if(ct&&(ut=Mv[ut]),J!==ut){switch(ut){case xa:s.depthFunc(s.NEVER);break;case ya:s.depthFunc(s.ALWAYS);break;case Ma:s.depthFunc(s.LESS);break;case cs:s.depthFunc(s.LEQUAL);break;case Sa:s.depthFunc(s.EQUAL);break;case ba:s.depthFunc(s.GEQUAL);break;case Ta:s.depthFunc(s.GREATER);break;case Ea:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}J=ut}},setLocked:function(ut){D=ut},setClear:function(ut){dt!==ut&&(ct&&(ut=1-ut),s.clearDepth(ut),dt=ut)},reset:function(){D=!1,$=null,J=null,dt=null,ct=!1}}}function i(){let D=!1,ct=null,$=null,J=null,dt=null,ut=null,zt=null,me=null,Le=null;return{setTest:function(ee){D||(ee?I(s.STENCIL_TEST):Z(s.STENCIL_TEST))},setMask:function(ee){ct!==ee&&!D&&(s.stencilMask(ee),ct=ee)},setFunc:function(ee,pn,Cn){($!==ee||J!==pn||dt!==Cn)&&(s.stencilFunc(ee,pn,Cn),$=ee,J=pn,dt=Cn)},setOp:function(ee,pn,Cn){(ut!==ee||zt!==pn||me!==Cn)&&(s.stencilOp(ee,pn,Cn),ut=ee,zt=pn,me=Cn)},setLocked:function(ee){D=ee},setClear:function(ee){Le!==ee&&(s.clearStencil(ee),Le=ee)},reset:function(){D=!1,ct=null,$=null,J=null,dt=null,ut=null,zt=null,me=null,Le=null}}}const r=new e,o=new n,a=new i,c=new WeakMap,l=new WeakMap;let h={},u={},f=new WeakMap,p=[],m=null,_=!1,g=null,d=null,M=null,v=null,x=null,A=null,E=null,w=new kt(0,0,0),R=0,b=!1,y=null,P=null,N=null,O=null,B=null;const q=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let W=!1,Y=0;const z=s.getParameter(s.VERSION);z.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(z)[1]),W=Y>=1):z.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),W=Y>=2);let Q=null,tt={};const rt=s.getParameter(s.SCISSOR_BOX),wt=s.getParameter(s.VIEWPORT),$t=new oe().fromArray(rt),X=new oe().fromArray(wt);function nt(D,ct,$,J){const dt=new Uint8Array(4),ut=s.createTexture();s.bindTexture(D,ut),s.texParameteri(D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(D,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let zt=0;zt<$;zt++)D===s.TEXTURE_3D||D===s.TEXTURE_2D_ARRAY?s.texImage3D(ct,0,s.RGBA,1,1,J,0,s.RGBA,s.UNSIGNED_BYTE,dt):s.texImage2D(ct+zt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,dt);return ut}const gt={};gt[s.TEXTURE_2D]=nt(s.TEXTURE_2D,s.TEXTURE_2D,1),gt[s.TEXTURE_CUBE_MAP]=nt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),gt[s.TEXTURE_2D_ARRAY]=nt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),gt[s.TEXTURE_3D]=nt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),I(s.DEPTH_TEST),o.setFunc(cs),Ht(!1),qt(pl),I(s.CULL_FACE),U(ri);function I(D){h[D]!==!0&&(s.enable(D),h[D]=!0)}function Z(D){h[D]!==!1&&(s.disable(D),h[D]=!1)}function ot(D,ct){return u[D]!==ct?(s.bindFramebuffer(D,ct),u[D]=ct,D===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=ct),D===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=ct),!0):!1}function lt(D,ct){let $=p,J=!1;if(D){$=f.get(ct),$===void 0&&($=[],f.set(ct,$));const dt=D.textures;if($.length!==dt.length||$[0]!==s.COLOR_ATTACHMENT0){for(let ut=0,zt=dt.length;ut<zt;ut++)$[ut]=s.COLOR_ATTACHMENT0+ut;$.length=dt.length,J=!0}}else $[0]!==s.BACK&&($[0]=s.BACK,J=!0);J&&s.drawBuffers($)}function Pt(D){return m!==D?(s.useProgram(D),m=D,!0):!1}const Ut={[yi]:s.FUNC_ADD,[Td]:s.FUNC_SUBTRACT,[Ed]:s.FUNC_REVERSE_SUBTRACT};Ut[wd]=s.MIN,Ut[Cd]=s.MAX;const ie={[Ad]:s.ZERO,[Rd]:s.ONE,[Pd]:s.SRC_COLOR,[_a]:s.SRC_ALPHA,[Od]:s.SRC_ALPHA_SATURATE,[Ud]:s.DST_COLOR,[Id]:s.DST_ALPHA,[Ld]:s.ONE_MINUS_SRC_COLOR,[va]:s.ONE_MINUS_SRC_ALPHA,[Nd]:s.ONE_MINUS_DST_COLOR,[Dd]:s.ONE_MINUS_DST_ALPHA,[Fd]:s.CONSTANT_COLOR,[kd]:s.ONE_MINUS_CONSTANT_COLOR,[zd]:s.CONSTANT_ALPHA,[Bd]:s.ONE_MINUS_CONSTANT_ALPHA};function U(D,ct,$,J,dt,ut,zt,me,Le,ee){if(D===ri){_===!0&&(Z(s.BLEND),_=!1);return}if(_===!1&&(I(s.BLEND),_=!0),D!==bd){if(D!==g||ee!==b){if((d!==yi||x!==yi)&&(s.blendEquation(s.FUNC_ADD),d=yi,x=yi),ee)switch(D){case rs:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ga:s.blendFunc(s.ONE,s.ONE);break;case ml:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case gl:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case rs:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ga:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case ml:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case gl:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}M=null,v=null,A=null,E=null,w.set(0,0,0),R=0,g=D,b=ee}return}dt=dt||ct,ut=ut||$,zt=zt||J,(ct!==d||dt!==x)&&(s.blendEquationSeparate(Ut[ct],Ut[dt]),d=ct,x=dt),($!==M||J!==v||ut!==A||zt!==E)&&(s.blendFuncSeparate(ie[$],ie[J],ie[ut],ie[zt]),M=$,v=J,A=ut,E=zt),(me.equals(w)===!1||Le!==R)&&(s.blendColor(me.r,me.g,me.b,Le),w.copy(me),R=Le),g=D,b=!1}function Pe(D,ct){D.side===cn?Z(s.CULL_FACE):I(s.CULL_FACE);let $=D.side===We;ct&&($=!$),Ht($),D.blending===rs&&D.transparent===!1?U(ri):U(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),o.setFunc(D.depthFunc),o.setTest(D.depthTest),o.setMask(D.depthWrite),r.setMask(D.colorWrite);const J=D.stencilWrite;a.setTest(J),J&&(a.setMask(D.stencilWriteMask),a.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),a.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),he(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?I(s.SAMPLE_ALPHA_TO_COVERAGE):Z(s.SAMPLE_ALPHA_TO_COVERAGE)}function Ht(D){y!==D&&(D?s.frontFace(s.CW):s.frontFace(s.CCW),y=D)}function qt(D){D!==Md?(I(s.CULL_FACE),D!==P&&(D===pl?s.cullFace(s.BACK):D===Sd?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Z(s.CULL_FACE),P=D}function At(D){D!==N&&(W&&s.lineWidth(D),N=D)}function he(D,ct,$){D?(I(s.POLYGON_OFFSET_FILL),(O!==ct||B!==$)&&(s.polygonOffset(ct,$),O=ct,B=$)):Z(s.POLYGON_OFFSET_FILL)}function Ct(D){D?I(s.SCISSOR_TEST):Z(s.SCISSOR_TEST)}function C(D){D===void 0&&(D=s.TEXTURE0+q-1),Q!==D&&(s.activeTexture(D),Q=D)}function S(D,ct,$){$===void 0&&(Q===null?$=s.TEXTURE0+q-1:$=Q);let J=tt[$];J===void 0&&(J={type:void 0,texture:void 0},tt[$]=J),(J.type!==D||J.texture!==ct)&&(Q!==$&&(s.activeTexture($),Q=$),s.bindTexture(D,ct||gt[D]),J.type=D,J.texture=ct)}function V(){const D=tt[Q];D!==void 0&&D.type!==void 0&&(s.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function K(){try{s.compressedTexImage2D.apply(s,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function et(){try{s.compressedTexImage3D.apply(s,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function j(){try{s.texSubImage2D.apply(s,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Tt(){try{s.texSubImage3D.apply(s,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ht(){try{s.compressedTexSubImage2D.apply(s,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function mt(){try{s.compressedTexSubImage3D.apply(s,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function jt(){try{s.texStorage2D.apply(s,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function it(){try{s.texStorage3D.apply(s,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function _t(){try{s.texImage2D.apply(s,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Lt(){try{s.texImage3D.apply(s,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Nt(D){$t.equals(D)===!1&&(s.scissor(D.x,D.y,D.z,D.w),$t.copy(D))}function vt(D){X.equals(D)===!1&&(s.viewport(D.x,D.y,D.z,D.w),X.copy(D))}function Yt(D,ct){let $=l.get(ct);$===void 0&&($=new WeakMap,l.set(ct,$));let J=$.get(D);J===void 0&&(J=s.getUniformBlockIndex(ct,D.name),$.set(D,J))}function Gt(D,ct){const J=l.get(ct).get(D);c.get(ct)!==J&&(s.uniformBlockBinding(ct,J,D.__bindingPointIndex),c.set(ct,J))}function ce(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},Q=null,tt={},u={},f=new WeakMap,p=[],m=null,_=!1,g=null,d=null,M=null,v=null,x=null,A=null,E=null,w=new kt(0,0,0),R=0,b=!1,y=null,P=null,N=null,O=null,B=null,$t.set(0,0,s.canvas.width,s.canvas.height),X.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:I,disable:Z,bindFramebuffer:ot,drawBuffers:lt,useProgram:Pt,setBlending:U,setMaterial:Pe,setFlipSided:Ht,setCullFace:qt,setLineWidth:At,setPolygonOffset:he,setScissorTest:Ct,activeTexture:C,bindTexture:S,unbindTexture:V,compressedTexImage2D:K,compressedTexImage3D:et,texImage2D:_t,texImage3D:Lt,updateUBOMapping:Yt,uniformBlockBinding:Gt,texStorage2D:jt,texStorage3D:it,texSubImage2D:j,texSubImage3D:Tt,compressedTexSubImage2D:ht,compressedTexSubImage3D:mt,scissor:Nt,viewport:vt,reset:ce}}function hh(s,t,e,n){const i=bv(n);switch(e){case Uu:return s*t;case Ou:return s*t;case Fu:return s*t*2;case Sc:return s*t/i.components*i.byteLength;case bc:return s*t/i.components*i.byteLength;case ku:return s*t*2/i.components*i.byteLength;case Tc:return s*t*2/i.components*i.byteLength;case Nu:return s*t*3/i.components*i.byteLength;case yn:return s*t*4/i.components*i.byteLength;case Ec:return s*t*4/i.components*i.byteLength;case Vr:case Hr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Gr:case Wr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Pa:case Ia:return Math.max(s,16)*Math.max(t,8)/4;case Ra:case La:return Math.max(s,8)*Math.max(t,8)/2;case Da:case Ua:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Na:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Oa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Fa:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case ka:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case za:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Ba:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Va:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Ha:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Ga:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Wa:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Xa:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case $a:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case qa:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Ya:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case ja:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Xr:case Ka:case Ja:return Math.ceil(s/4)*Math.ceil(t/4)*16;case zu:case Za:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Qa:case tc:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function bv(s){switch(s){case Vn:case Lu:return{byteLength:1,components:1};case qs:case Iu:case js:return{byteLength:2,components:1};case yc:case Mc:return{byteLength:2,components:4};case Ci:case xc:case En:return{byteLength:4,components:1};case Du:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}function Tv(s,t,e,n,i,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ft,h=new WeakMap;let u;const f=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(C,S){return p?new OffscreenCanvas(C,S):to("canvas")}function _(C,S,V){let K=1;const et=Ct(C);if((et.width>V||et.height>V)&&(K=V/Math.max(et.width,et.height)),K<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const j=Math.floor(K*et.width),Tt=Math.floor(K*et.height);u===void 0&&(u=m(j,Tt));const ht=S?m(j,Tt):u;return ht.width=j,ht.height=Tt,ht.getContext("2d").drawImage(C,0,0,j,Tt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+et.width+"x"+et.height+") to ("+j+"x"+Tt+")."),ht}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+et.width+"x"+et.height+")."),C;return C}function g(C){return C.generateMipmaps}function d(C){s.generateMipmap(C)}function M(C){return C.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?s.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function v(C,S,V,K,et=!1){if(C!==null){if(s[C]!==void 0)return s[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let j=S;if(S===s.RED&&(V===s.FLOAT&&(j=s.R32F),V===s.HALF_FLOAT&&(j=s.R16F),V===s.UNSIGNED_BYTE&&(j=s.R8)),S===s.RED_INTEGER&&(V===s.UNSIGNED_BYTE&&(j=s.R8UI),V===s.UNSIGNED_SHORT&&(j=s.R16UI),V===s.UNSIGNED_INT&&(j=s.R32UI),V===s.BYTE&&(j=s.R8I),V===s.SHORT&&(j=s.R16I),V===s.INT&&(j=s.R32I)),S===s.RG&&(V===s.FLOAT&&(j=s.RG32F),V===s.HALF_FLOAT&&(j=s.RG16F),V===s.UNSIGNED_BYTE&&(j=s.RG8)),S===s.RG_INTEGER&&(V===s.UNSIGNED_BYTE&&(j=s.RG8UI),V===s.UNSIGNED_SHORT&&(j=s.RG16UI),V===s.UNSIGNED_INT&&(j=s.RG32UI),V===s.BYTE&&(j=s.RG8I),V===s.SHORT&&(j=s.RG16I),V===s.INT&&(j=s.RG32I)),S===s.RGB_INTEGER&&(V===s.UNSIGNED_BYTE&&(j=s.RGB8UI),V===s.UNSIGNED_SHORT&&(j=s.RGB16UI),V===s.UNSIGNED_INT&&(j=s.RGB32UI),V===s.BYTE&&(j=s.RGB8I),V===s.SHORT&&(j=s.RGB16I),V===s.INT&&(j=s.RGB32I)),S===s.RGBA_INTEGER&&(V===s.UNSIGNED_BYTE&&(j=s.RGBA8UI),V===s.UNSIGNED_SHORT&&(j=s.RGBA16UI),V===s.UNSIGNED_INT&&(j=s.RGBA32UI),V===s.BYTE&&(j=s.RGBA8I),V===s.SHORT&&(j=s.RGBA16I),V===s.INT&&(j=s.RGBA32I)),S===s.RGB&&V===s.UNSIGNED_INT_5_9_9_9_REV&&(j=s.RGB9_E5),S===s.RGBA){const Tt=et?lo:Kt.getTransfer(K);V===s.FLOAT&&(j=s.RGBA32F),V===s.HALF_FLOAT&&(j=s.RGBA16F),V===s.UNSIGNED_BYTE&&(j=Tt===re?s.SRGB8_ALPHA8:s.RGBA8),V===s.UNSIGNED_SHORT_4_4_4_4&&(j=s.RGBA4),V===s.UNSIGNED_SHORT_5_5_5_1&&(j=s.RGB5_A1)}return(j===s.R16F||j===s.R32F||j===s.RG16F||j===s.RG32F||j===s.RGBA16F||j===s.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function x(C,S){let V;return C?S===null||S===Ci||S===us?V=s.DEPTH24_STENCIL8:S===En?V=s.DEPTH32F_STENCIL8:S===qs&&(V=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Ci||S===us?V=s.DEPTH_COMPONENT24:S===En?V=s.DEPTH_COMPONENT32F:S===qs&&(V=s.DEPTH_COMPONENT16),V}function A(C,S){return g(C)===!0||C.isFramebufferTexture&&C.minFilter!==sn&&C.minFilter!==Tn?Math.log2(Math.max(S.width,S.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?S.mipmaps.length:1}function E(C){const S=C.target;S.removeEventListener("dispose",E),R(S),S.isVideoTexture&&h.delete(S)}function w(C){const S=C.target;S.removeEventListener("dispose",w),y(S)}function R(C){const S=n.get(C);if(S.__webglInit===void 0)return;const V=C.source,K=f.get(V);if(K){const et=K[S.__cacheKey];et.usedTimes--,et.usedTimes===0&&b(C),Object.keys(K).length===0&&f.delete(V)}n.remove(C)}function b(C){const S=n.get(C);s.deleteTexture(S.__webglTexture);const V=C.source,K=f.get(V);delete K[S.__cacheKey],o.memory.textures--}function y(C){const S=n.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),n.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(S.__webglFramebuffer[K]))for(let et=0;et<S.__webglFramebuffer[K].length;et++)s.deleteFramebuffer(S.__webglFramebuffer[K][et]);else s.deleteFramebuffer(S.__webglFramebuffer[K]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[K])}else{if(Array.isArray(S.__webglFramebuffer))for(let K=0;K<S.__webglFramebuffer.length;K++)s.deleteFramebuffer(S.__webglFramebuffer[K]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let K=0;K<S.__webglColorRenderbuffer.length;K++)S.__webglColorRenderbuffer[K]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[K]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const V=C.textures;for(let K=0,et=V.length;K<et;K++){const j=n.get(V[K]);j.__webglTexture&&(s.deleteTexture(j.__webglTexture),o.memory.textures--),n.remove(V[K])}n.remove(C)}let P=0;function N(){P=0}function O(){const C=P;return C>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+i.maxTextures),P+=1,C}function B(C){const S=[];return S.push(C.wrapS),S.push(C.wrapT),S.push(C.wrapR||0),S.push(C.magFilter),S.push(C.minFilter),S.push(C.anisotropy),S.push(C.internalFormat),S.push(C.format),S.push(C.type),S.push(C.generateMipmaps),S.push(C.premultiplyAlpha),S.push(C.flipY),S.push(C.unpackAlignment),S.push(C.colorSpace),S.join()}function q(C,S){const V=n.get(C);if(C.isVideoTexture&&At(C),C.isRenderTargetTexture===!1&&C.version>0&&V.__version!==C.version){const K=C.image;if(K===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{X(V,C,S);return}}e.bindTexture(s.TEXTURE_2D,V.__webglTexture,s.TEXTURE0+S)}function W(C,S){const V=n.get(C);if(C.version>0&&V.__version!==C.version){X(V,C,S);return}e.bindTexture(s.TEXTURE_2D_ARRAY,V.__webglTexture,s.TEXTURE0+S)}function Y(C,S){const V=n.get(C);if(C.version>0&&V.__version!==C.version){X(V,C,S);return}e.bindTexture(s.TEXTURE_3D,V.__webglTexture,s.TEXTURE0+S)}function z(C,S){const V=n.get(C);if(C.version>0&&V.__version!==C.version){nt(V,C,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,V.__webglTexture,s.TEXTURE0+S)}const Q={[Zr]:s.REPEAT,[bi]:s.CLAMP_TO_EDGE,[Aa]:s.MIRRORED_REPEAT},tt={[sn]:s.NEAREST,[jd]:s.NEAREST_MIPMAP_NEAREST,[er]:s.NEAREST_MIPMAP_LINEAR,[Tn]:s.LINEAR,[So]:s.LINEAR_MIPMAP_NEAREST,[Ti]:s.LINEAR_MIPMAP_LINEAR},rt={[Qd]:s.NEVER,[rp]:s.ALWAYS,[tp]:s.LESS,[Vu]:s.LEQUAL,[ep]:s.EQUAL,[sp]:s.GEQUAL,[np]:s.GREATER,[ip]:s.NOTEQUAL};function wt(C,S){if(S.type===En&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===Tn||S.magFilter===So||S.magFilter===er||S.magFilter===Ti||S.minFilter===Tn||S.minFilter===So||S.minFilter===er||S.minFilter===Ti)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(C,s.TEXTURE_WRAP_S,Q[S.wrapS]),s.texParameteri(C,s.TEXTURE_WRAP_T,Q[S.wrapT]),(C===s.TEXTURE_3D||C===s.TEXTURE_2D_ARRAY)&&s.texParameteri(C,s.TEXTURE_WRAP_R,Q[S.wrapR]),s.texParameteri(C,s.TEXTURE_MAG_FILTER,tt[S.magFilter]),s.texParameteri(C,s.TEXTURE_MIN_FILTER,tt[S.minFilter]),S.compareFunction&&(s.texParameteri(C,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(C,s.TEXTURE_COMPARE_FUNC,rt[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===sn||S.minFilter!==er&&S.minFilter!==Ti||S.type===En&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){const V=t.get("EXT_texture_filter_anisotropic");s.texParameterf(C,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,i.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function $t(C,S){let V=!1;C.__webglInit===void 0&&(C.__webglInit=!0,S.addEventListener("dispose",E));const K=S.source;let et=f.get(K);et===void 0&&(et={},f.set(K,et));const j=B(S);if(j!==C.__cacheKey){et[j]===void 0&&(et[j]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,V=!0),et[j].usedTimes++;const Tt=et[C.__cacheKey];Tt!==void 0&&(et[C.__cacheKey].usedTimes--,Tt.usedTimes===0&&b(S)),C.__cacheKey=j,C.__webglTexture=et[j].texture}return V}function X(C,S,V){let K=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(K=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(K=s.TEXTURE_3D);const et=$t(C,S),j=S.source;e.bindTexture(K,C.__webglTexture,s.TEXTURE0+V);const Tt=n.get(j);if(j.version!==Tt.__version||et===!0){e.activeTexture(s.TEXTURE0+V);const ht=Kt.getPrimaries(Kt.workingColorSpace),mt=S.colorSpace===Zn?null:Kt.getPrimaries(S.colorSpace),jt=S.colorSpace===Zn||ht===mt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,jt);let it=_(S.image,!1,i.maxTextureSize);it=he(S,it);const _t=r.convert(S.format,S.colorSpace),Lt=r.convert(S.type);let Nt=v(S.internalFormat,_t,Lt,S.colorSpace,S.isVideoTexture);wt(K,S);let vt;const Yt=S.mipmaps,Gt=S.isVideoTexture!==!0,ce=Tt.__version===void 0||et===!0,D=j.dataReady,ct=A(S,it);if(S.isDepthTexture)Nt=x(S.format===fs,S.type),ce&&(Gt?e.texStorage2D(s.TEXTURE_2D,1,Nt,it.width,it.height):e.texImage2D(s.TEXTURE_2D,0,Nt,it.width,it.height,0,_t,Lt,null));else if(S.isDataTexture)if(Yt.length>0){Gt&&ce&&e.texStorage2D(s.TEXTURE_2D,ct,Nt,Yt[0].width,Yt[0].height);for(let $=0,J=Yt.length;$<J;$++)vt=Yt[$],Gt?D&&e.texSubImage2D(s.TEXTURE_2D,$,0,0,vt.width,vt.height,_t,Lt,vt.data):e.texImage2D(s.TEXTURE_2D,$,Nt,vt.width,vt.height,0,_t,Lt,vt.data);S.generateMipmaps=!1}else Gt?(ce&&e.texStorage2D(s.TEXTURE_2D,ct,Nt,it.width,it.height),D&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,it.width,it.height,_t,Lt,it.data)):e.texImage2D(s.TEXTURE_2D,0,Nt,it.width,it.height,0,_t,Lt,it.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Gt&&ce&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ct,Nt,Yt[0].width,Yt[0].height,it.depth);for(let $=0,J=Yt.length;$<J;$++)if(vt=Yt[$],S.format!==yn)if(_t!==null)if(Gt){if(D)if(S.layerUpdates.size>0){const dt=hh(vt.width,vt.height,S.format,S.type);for(const ut of S.layerUpdates){const zt=vt.data.subarray(ut*dt/vt.data.BYTES_PER_ELEMENT,(ut+1)*dt/vt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,$,0,0,ut,vt.width,vt.height,1,_t,zt)}S.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,$,0,0,0,vt.width,vt.height,it.depth,_t,vt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,$,Nt,vt.width,vt.height,it.depth,0,vt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Gt?D&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,$,0,0,0,vt.width,vt.height,it.depth,_t,Lt,vt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,$,Nt,vt.width,vt.height,it.depth,0,_t,Lt,vt.data)}else{Gt&&ce&&e.texStorage2D(s.TEXTURE_2D,ct,Nt,Yt[0].width,Yt[0].height);for(let $=0,J=Yt.length;$<J;$++)vt=Yt[$],S.format!==yn?_t!==null?Gt?D&&e.compressedTexSubImage2D(s.TEXTURE_2D,$,0,0,vt.width,vt.height,_t,vt.data):e.compressedTexImage2D(s.TEXTURE_2D,$,Nt,vt.width,vt.height,0,vt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Gt?D&&e.texSubImage2D(s.TEXTURE_2D,$,0,0,vt.width,vt.height,_t,Lt,vt.data):e.texImage2D(s.TEXTURE_2D,$,Nt,vt.width,vt.height,0,_t,Lt,vt.data)}else if(S.isDataArrayTexture)if(Gt){if(ce&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ct,Nt,it.width,it.height,it.depth),D)if(S.layerUpdates.size>0){const $=hh(it.width,it.height,S.format,S.type);for(const J of S.layerUpdates){const dt=it.data.subarray(J*$/it.data.BYTES_PER_ELEMENT,(J+1)*$/it.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,J,it.width,it.height,1,_t,Lt,dt)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,it.width,it.height,it.depth,_t,Lt,it.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Nt,it.width,it.height,it.depth,0,_t,Lt,it.data);else if(S.isData3DTexture)Gt?(ce&&e.texStorage3D(s.TEXTURE_3D,ct,Nt,it.width,it.height,it.depth),D&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,it.width,it.height,it.depth,_t,Lt,it.data)):e.texImage3D(s.TEXTURE_3D,0,Nt,it.width,it.height,it.depth,0,_t,Lt,it.data);else if(S.isFramebufferTexture){if(ce)if(Gt)e.texStorage2D(s.TEXTURE_2D,ct,Nt,it.width,it.height);else{let $=it.width,J=it.height;for(let dt=0;dt<ct;dt++)e.texImage2D(s.TEXTURE_2D,dt,Nt,$,J,0,_t,Lt,null),$>>=1,J>>=1}}else if(Yt.length>0){if(Gt&&ce){const $=Ct(Yt[0]);e.texStorage2D(s.TEXTURE_2D,ct,Nt,$.width,$.height)}for(let $=0,J=Yt.length;$<J;$++)vt=Yt[$],Gt?D&&e.texSubImage2D(s.TEXTURE_2D,$,0,0,_t,Lt,vt):e.texImage2D(s.TEXTURE_2D,$,Nt,_t,Lt,vt);S.generateMipmaps=!1}else if(Gt){if(ce){const $=Ct(it);e.texStorage2D(s.TEXTURE_2D,ct,Nt,$.width,$.height)}D&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,_t,Lt,it)}else e.texImage2D(s.TEXTURE_2D,0,Nt,_t,Lt,it);g(S)&&d(K),Tt.__version=j.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function nt(C,S,V){if(S.image.length!==6)return;const K=$t(C,S),et=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,C.__webglTexture,s.TEXTURE0+V);const j=n.get(et);if(et.version!==j.__version||K===!0){e.activeTexture(s.TEXTURE0+V);const Tt=Kt.getPrimaries(Kt.workingColorSpace),ht=S.colorSpace===Zn?null:Kt.getPrimaries(S.colorSpace),mt=S.colorSpace===Zn||Tt===ht?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,mt);const jt=S.isCompressedTexture||S.image[0].isCompressedTexture,it=S.image[0]&&S.image[0].isDataTexture,_t=[];for(let J=0;J<6;J++)!jt&&!it?_t[J]=_(S.image[J],!0,i.maxCubemapSize):_t[J]=it?S.image[J].image:S.image[J],_t[J]=he(S,_t[J]);const Lt=_t[0],Nt=r.convert(S.format,S.colorSpace),vt=r.convert(S.type),Yt=v(S.internalFormat,Nt,vt,S.colorSpace),Gt=S.isVideoTexture!==!0,ce=j.__version===void 0||K===!0,D=et.dataReady;let ct=A(S,Lt);wt(s.TEXTURE_CUBE_MAP,S);let $;if(jt){Gt&&ce&&e.texStorage2D(s.TEXTURE_CUBE_MAP,ct,Yt,Lt.width,Lt.height);for(let J=0;J<6;J++){$=_t[J].mipmaps;for(let dt=0;dt<$.length;dt++){const ut=$[dt];S.format!==yn?Nt!==null?Gt?D&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt,0,0,ut.width,ut.height,Nt,ut.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt,Yt,ut.width,ut.height,0,ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Gt?D&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt,0,0,ut.width,ut.height,Nt,vt,ut.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt,Yt,ut.width,ut.height,0,Nt,vt,ut.data)}}}else{if($=S.mipmaps,Gt&&ce){$.length>0&&ct++;const J=Ct(_t[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,ct,Yt,J.width,J.height)}for(let J=0;J<6;J++)if(it){Gt?D&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,_t[J].width,_t[J].height,Nt,vt,_t[J].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Yt,_t[J].width,_t[J].height,0,Nt,vt,_t[J].data);for(let dt=0;dt<$.length;dt++){const zt=$[dt].image[J].image;Gt?D&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt+1,0,0,zt.width,zt.height,Nt,vt,zt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt+1,Yt,zt.width,zt.height,0,Nt,vt,zt.data)}}else{Gt?D&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Nt,vt,_t[J]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Yt,Nt,vt,_t[J]);for(let dt=0;dt<$.length;dt++){const ut=$[dt];Gt?D&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt+1,0,0,Nt,vt,ut.image[J]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt+1,Yt,Nt,vt,ut.image[J])}}}g(S)&&d(s.TEXTURE_CUBE_MAP),j.__version=et.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function gt(C,S,V,K,et,j){const Tt=r.convert(V.format,V.colorSpace),ht=r.convert(V.type),mt=v(V.internalFormat,Tt,ht,V.colorSpace),jt=n.get(S),it=n.get(V);if(it.__renderTarget=S,!jt.__hasExternalTextures){const _t=Math.max(1,S.width>>j),Lt=Math.max(1,S.height>>j);et===s.TEXTURE_3D||et===s.TEXTURE_2D_ARRAY?e.texImage3D(et,j,mt,_t,Lt,S.depth,0,Tt,ht,null):e.texImage2D(et,j,mt,_t,Lt,0,Tt,ht,null)}e.bindFramebuffer(s.FRAMEBUFFER,C),qt(S)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,K,et,it.__webglTexture,0,Ht(S)):(et===s.TEXTURE_2D||et>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,K,et,it.__webglTexture,j),e.bindFramebuffer(s.FRAMEBUFFER,null)}function I(C,S,V){if(s.bindRenderbuffer(s.RENDERBUFFER,C),S.depthBuffer){const K=S.depthTexture,et=K&&K.isDepthTexture?K.type:null,j=x(S.stencilBuffer,et),Tt=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ht=Ht(S);qt(S)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ht,j,S.width,S.height):V?s.renderbufferStorageMultisample(s.RENDERBUFFER,ht,j,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,j,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Tt,s.RENDERBUFFER,C)}else{const K=S.textures;for(let et=0;et<K.length;et++){const j=K[et],Tt=r.convert(j.format,j.colorSpace),ht=r.convert(j.type),mt=v(j.internalFormat,Tt,ht,j.colorSpace),jt=Ht(S);V&&qt(S)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,jt,mt,S.width,S.height):qt(S)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,jt,mt,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,mt,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Z(C,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,C),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const K=n.get(S.depthTexture);K.__renderTarget=S,(!K.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),q(S.depthTexture,0);const et=K.__webglTexture,j=Ht(S);if(S.depthTexture.format===os)qt(S)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,et,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,et,0);else if(S.depthTexture.format===fs)qt(S)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,et,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,et,0);else throw new Error("Unknown depthTexture format")}function ot(C){const S=n.get(C),V=C.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==C.depthTexture){const K=C.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),K){const et=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,K.removeEventListener("dispose",et)};K.addEventListener("dispose",et),S.__depthDisposeCallback=et}S.__boundDepthTexture=K}if(C.depthTexture&&!S.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");Z(S.__webglFramebuffer,C)}else if(V){S.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[K]),S.__webglDepthbuffer[K]===void 0)S.__webglDepthbuffer[K]=s.createRenderbuffer(),I(S.__webglDepthbuffer[K],C,!1);else{const et=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,j=S.__webglDepthbuffer[K];s.bindRenderbuffer(s.RENDERBUFFER,j),s.framebufferRenderbuffer(s.FRAMEBUFFER,et,s.RENDERBUFFER,j)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),I(S.__webglDepthbuffer,C,!1);else{const K=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,et=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,et),s.framebufferRenderbuffer(s.FRAMEBUFFER,K,s.RENDERBUFFER,et)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function lt(C,S,V){const K=n.get(C);S!==void 0&&gt(K.__webglFramebuffer,C,C.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),V!==void 0&&ot(C)}function Pt(C){const S=C.texture,V=n.get(C),K=n.get(S);C.addEventListener("dispose",w);const et=C.textures,j=C.isWebGLCubeRenderTarget===!0,Tt=et.length>1;if(Tt||(K.__webglTexture===void 0&&(K.__webglTexture=s.createTexture()),K.__version=S.version,o.memory.textures++),j){V.__webglFramebuffer=[];for(let ht=0;ht<6;ht++)if(S.mipmaps&&S.mipmaps.length>0){V.__webglFramebuffer[ht]=[];for(let mt=0;mt<S.mipmaps.length;mt++)V.__webglFramebuffer[ht][mt]=s.createFramebuffer()}else V.__webglFramebuffer[ht]=s.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){V.__webglFramebuffer=[];for(let ht=0;ht<S.mipmaps.length;ht++)V.__webglFramebuffer[ht]=s.createFramebuffer()}else V.__webglFramebuffer=s.createFramebuffer();if(Tt)for(let ht=0,mt=et.length;ht<mt;ht++){const jt=n.get(et[ht]);jt.__webglTexture===void 0&&(jt.__webglTexture=s.createTexture(),o.memory.textures++)}if(C.samples>0&&qt(C)===!1){V.__webglMultisampledFramebuffer=s.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let ht=0;ht<et.length;ht++){const mt=et[ht];V.__webglColorRenderbuffer[ht]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,V.__webglColorRenderbuffer[ht]);const jt=r.convert(mt.format,mt.colorSpace),it=r.convert(mt.type),_t=v(mt.internalFormat,jt,it,mt.colorSpace,C.isXRRenderTarget===!0),Lt=Ht(C);s.renderbufferStorageMultisample(s.RENDERBUFFER,Lt,_t,C.width,C.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ht,s.RENDERBUFFER,V.__webglColorRenderbuffer[ht])}s.bindRenderbuffer(s.RENDERBUFFER,null),C.depthBuffer&&(V.__webglDepthRenderbuffer=s.createRenderbuffer(),I(V.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(j){e.bindTexture(s.TEXTURE_CUBE_MAP,K.__webglTexture),wt(s.TEXTURE_CUBE_MAP,S);for(let ht=0;ht<6;ht++)if(S.mipmaps&&S.mipmaps.length>0)for(let mt=0;mt<S.mipmaps.length;mt++)gt(V.__webglFramebuffer[ht][mt],C,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,mt);else gt(V.__webglFramebuffer[ht],C,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0);g(S)&&d(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Tt){for(let ht=0,mt=et.length;ht<mt;ht++){const jt=et[ht],it=n.get(jt);e.bindTexture(s.TEXTURE_2D,it.__webglTexture),wt(s.TEXTURE_2D,jt),gt(V.__webglFramebuffer,C,jt,s.COLOR_ATTACHMENT0+ht,s.TEXTURE_2D,0),g(jt)&&d(s.TEXTURE_2D)}e.unbindTexture()}else{let ht=s.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ht=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(ht,K.__webglTexture),wt(ht,S),S.mipmaps&&S.mipmaps.length>0)for(let mt=0;mt<S.mipmaps.length;mt++)gt(V.__webglFramebuffer[mt],C,S,s.COLOR_ATTACHMENT0,ht,mt);else gt(V.__webglFramebuffer,C,S,s.COLOR_ATTACHMENT0,ht,0);g(S)&&d(ht),e.unbindTexture()}C.depthBuffer&&ot(C)}function Ut(C){const S=C.textures;for(let V=0,K=S.length;V<K;V++){const et=S[V];if(g(et)){const j=M(C),Tt=n.get(et).__webglTexture;e.bindTexture(j,Tt),d(j),e.unbindTexture()}}}const ie=[],U=[];function Pe(C){if(C.samples>0){if(qt(C)===!1){const S=C.textures,V=C.width,K=C.height;let et=s.COLOR_BUFFER_BIT;const j=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Tt=n.get(C),ht=S.length>1;if(ht)for(let mt=0;mt<S.length;mt++)e.bindFramebuffer(s.FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+mt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Tt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+mt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Tt.__webglFramebuffer);for(let mt=0;mt<S.length;mt++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(et|=s.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(et|=s.STENCIL_BUFFER_BIT)),ht){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Tt.__webglColorRenderbuffer[mt]);const jt=n.get(S[mt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,jt,0)}s.blitFramebuffer(0,0,V,K,0,0,V,K,et,s.NEAREST),c===!0&&(ie.length=0,U.length=0,ie.push(s.COLOR_ATTACHMENT0+mt),C.depthBuffer&&C.resolveDepthBuffer===!1&&(ie.push(j),U.push(j),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,U)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,ie))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),ht)for(let mt=0;mt<S.length;mt++){e.bindFramebuffer(s.FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+mt,s.RENDERBUFFER,Tt.__webglColorRenderbuffer[mt]);const jt=n.get(S[mt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Tt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+mt,s.TEXTURE_2D,jt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Tt.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&c){const S=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function Ht(C){return Math.min(i.maxSamples,C.samples)}function qt(C){const S=n.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function At(C){const S=o.render.frame;h.get(C)!==S&&(h.set(C,S),C.update())}function he(C,S){const V=C.colorSpace,K=C.format,et=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||V!==ms&&V!==Zn&&(Kt.getTransfer(V)===re?(K!==yn||et!==Vn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),S}function Ct(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(l.width=C.naturalWidth||C.width,l.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(l.width=C.displayWidth,l.height=C.displayHeight):(l.width=C.width,l.height=C.height),l}this.allocateTextureUnit=O,this.resetTextureUnits=N,this.setTexture2D=q,this.setTexture2DArray=W,this.setTexture3D=Y,this.setTextureCube=z,this.rebindTextures=lt,this.setupRenderTarget=Pt,this.updateRenderTargetMipmap=Ut,this.updateMultisampleRenderTarget=Pe,this.setupDepthRenderbuffer=ot,this.setupFrameBufferTexture=gt,this.useMultisampledRTT=qt}function Ev(s,t){function e(n,i=Zn){let r;const o=Kt.getTransfer(i);if(n===Vn)return s.UNSIGNED_BYTE;if(n===yc)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Mc)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Du)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Lu)return s.BYTE;if(n===Iu)return s.SHORT;if(n===qs)return s.UNSIGNED_SHORT;if(n===xc)return s.INT;if(n===Ci)return s.UNSIGNED_INT;if(n===En)return s.FLOAT;if(n===js)return s.HALF_FLOAT;if(n===Uu)return s.ALPHA;if(n===Nu)return s.RGB;if(n===yn)return s.RGBA;if(n===Ou)return s.LUMINANCE;if(n===Fu)return s.LUMINANCE_ALPHA;if(n===os)return s.DEPTH_COMPONENT;if(n===fs)return s.DEPTH_STENCIL;if(n===Sc)return s.RED;if(n===bc)return s.RED_INTEGER;if(n===ku)return s.RG;if(n===Tc)return s.RG_INTEGER;if(n===Ec)return s.RGBA_INTEGER;if(n===Vr||n===Hr||n===Gr||n===Wr)if(o===re)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Vr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Hr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Gr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Wr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Vr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Hr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Gr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Wr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ra||n===Pa||n===La||n===Ia)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ra)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Pa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===La)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ia)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Da||n===Ua||n===Na)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Da||n===Ua)return o===re?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Na)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Oa||n===Fa||n===ka||n===za||n===Ba||n===Va||n===Ha||n===Ga||n===Wa||n===Xa||n===$a||n===qa||n===Ya||n===ja)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Oa)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Fa)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ka)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===za)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ba)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Va)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ha)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ga)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Wa)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Xa)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===$a)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===qa)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ya)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ja)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Xr||n===Ka||n===Ja)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Xr)return o===re?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ka)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ja)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===zu||n===Za||n===Qa||n===tc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Xr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Za)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Qa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===tc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===us?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}class wv extends je{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Ce extends pe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Cv={type:"move"};class jo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ce,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ce,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ce,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(const _ of t.hand.values()){const g=e.getJointPose(_,n),d=this._getHandJoint(l,_);g!==null&&(d.matrix.fromArray(g.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=g.radius),d.visible=g!==null}const h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),p=.02,m=.005;l.inputState.pinching&&f>p+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=p-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Cv)))}return a!==null&&(a.visible=i!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Ce;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const Av=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Rv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Pv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new Fe,r=t.properties.get(i);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Hn({vertexShader:Av,fragmentShader:Rv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new It(new an(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Lv extends gs{constructor(t,e){super();const n=this;let i=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,f=null,p=null,m=null;const _=new Pv,g=e.getContextAttributes();let d=null,M=null;const v=[],x=[],A=new Ft;let E=null;const w=new je;w.viewport=new oe;const R=new je;R.viewport=new oe;const b=[w,R],y=new wv;let P=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let nt=v[X];return nt===void 0&&(nt=new jo,v[X]=nt),nt.getTargetRaySpace()},this.getControllerGrip=function(X){let nt=v[X];return nt===void 0&&(nt=new jo,v[X]=nt),nt.getGripSpace()},this.getHand=function(X){let nt=v[X];return nt===void 0&&(nt=new jo,v[X]=nt),nt.getHandSpace()};function O(X){const nt=x.indexOf(X.inputSource);if(nt===-1)return;const gt=v[nt];gt!==void 0&&(gt.update(X.inputSource,X.frame,l||o),gt.dispatchEvent({type:X.type,data:X.inputSource}))}function B(){i.removeEventListener("select",O),i.removeEventListener("selectstart",O),i.removeEventListener("selectend",O),i.removeEventListener("squeeze",O),i.removeEventListener("squeezestart",O),i.removeEventListener("squeezeend",O),i.removeEventListener("end",B),i.removeEventListener("inputsourceschange",q);for(let X=0;X<v.length;X++){const nt=x[X];nt!==null&&(x[X]=null,v[X].disconnect(nt))}P=null,N=null,_.reset(),t.setRenderTarget(d),p=null,f=null,u=null,i=null,M=null,$t.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){a=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(X){l=X},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return u},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(X){if(i=X,i!==null){if(d=t.getRenderTarget(),i.addEventListener("select",O),i.addEventListener("selectstart",O),i.addEventListener("selectend",O),i.addEventListener("squeeze",O),i.addEventListener("squeezestart",O),i.addEventListener("squeezeend",O),i.addEventListener("end",B),i.addEventListener("inputsourceschange",q),g.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(A),i.renderState.layers===void 0){const nt={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(i,e,nt),i.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),M=new Ai(p.framebufferWidth,p.framebufferHeight,{format:yn,type:Vn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let nt=null,gt=null,I=null;g.depth&&(I=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,nt=g.stencil?fs:os,gt=g.stencil?us:Ci);const Z={colorFormat:e.RGBA8,depthFormat:I,scaleFactor:r};u=new XRWebGLBinding(i,e),f=u.createProjectionLayer(Z),i.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),M=new Ai(f.textureWidth,f.textureHeight,{format:yn,type:Vn,depthTexture:new tf(f.textureWidth,f.textureHeight,gt,void 0,void 0,void 0,void 0,void 0,void 0,nt),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await i.requestReferenceSpace(a),$t.setContext(i),$t.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function q(X){for(let nt=0;nt<X.removed.length;nt++){const gt=X.removed[nt],I=x.indexOf(gt);I>=0&&(x[I]=null,v[I].disconnect(gt))}for(let nt=0;nt<X.added.length;nt++){const gt=X.added[nt];let I=x.indexOf(gt);if(I===-1){for(let ot=0;ot<v.length;ot++)if(ot>=x.length){x.push(gt),I=ot;break}else if(x[ot]===null){x[ot]=gt,I=ot;break}if(I===-1)break}const Z=v[I];Z&&Z.connect(gt)}}const W=new L,Y=new L;function z(X,nt,gt){W.setFromMatrixPosition(nt.matrixWorld),Y.setFromMatrixPosition(gt.matrixWorld);const I=W.distanceTo(Y),Z=nt.projectionMatrix.elements,ot=gt.projectionMatrix.elements,lt=Z[14]/(Z[10]-1),Pt=Z[14]/(Z[10]+1),Ut=(Z[9]+1)/Z[5],ie=(Z[9]-1)/Z[5],U=(Z[8]-1)/Z[0],Pe=(ot[8]+1)/ot[0],Ht=lt*U,qt=lt*Pe,At=I/(-U+Pe),he=At*-U;if(nt.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(he),X.translateZ(At),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),Z[10]===-1)X.projectionMatrix.copy(nt.projectionMatrix),X.projectionMatrixInverse.copy(nt.projectionMatrixInverse);else{const Ct=lt+At,C=Pt+At,S=Ht-he,V=qt+(I-he),K=Ut*Pt/C*Ct,et=ie*Pt/C*Ct;X.projectionMatrix.makePerspective(S,V,K,et,Ct,C),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function Q(X,nt){nt===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(nt.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(i===null)return;let nt=X.near,gt=X.far;_.texture!==null&&(_.depthNear>0&&(nt=_.depthNear),_.depthFar>0&&(gt=_.depthFar)),y.near=R.near=w.near=nt,y.far=R.far=w.far=gt,(P!==y.near||N!==y.far)&&(i.updateRenderState({depthNear:y.near,depthFar:y.far}),P=y.near,N=y.far),w.layers.mask=X.layers.mask|2,R.layers.mask=X.layers.mask|4,y.layers.mask=w.layers.mask|R.layers.mask;const I=X.parent,Z=y.cameras;Q(y,I);for(let ot=0;ot<Z.length;ot++)Q(Z[ot],I);Z.length===2?z(y,w,R):y.projectionMatrix.copy(w.projectionMatrix),tt(X,y,I)};function tt(X,nt,gt){gt===null?X.matrix.copy(nt.matrixWorld):(X.matrix.copy(gt.matrixWorld),X.matrix.invert(),X.matrix.multiply(nt.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(nt.projectionMatrix),X.projectionMatrixInverse.copy(nt.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=ds*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(f===null&&p===null))return c},this.setFoveation=function(X){c=X,f!==null&&(f.fixedFoveation=X),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=X)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(y)};let rt=null;function wt(X,nt){if(h=nt.getViewerPose(l||o),m=nt,h!==null){const gt=h.views;p!==null&&(t.setRenderTargetFramebuffer(M,p.framebuffer),t.setRenderTarget(M));let I=!1;gt.length!==y.cameras.length&&(y.cameras.length=0,I=!0);for(let ot=0;ot<gt.length;ot++){const lt=gt[ot];let Pt=null;if(p!==null)Pt=p.getViewport(lt);else{const ie=u.getViewSubImage(f,lt);Pt=ie.viewport,ot===0&&(t.setRenderTargetTextures(M,ie.colorTexture,f.ignoreDepthValues?void 0:ie.depthStencilTexture),t.setRenderTarget(M))}let Ut=b[ot];Ut===void 0&&(Ut=new je,Ut.layers.enable(ot),Ut.viewport=new oe,b[ot]=Ut),Ut.matrix.fromArray(lt.transform.matrix),Ut.matrix.decompose(Ut.position,Ut.quaternion,Ut.scale),Ut.projectionMatrix.fromArray(lt.projectionMatrix),Ut.projectionMatrixInverse.copy(Ut.projectionMatrix).invert(),Ut.viewport.set(Pt.x,Pt.y,Pt.width,Pt.height),ot===0&&(y.matrix.copy(Ut.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),I===!0&&y.cameras.push(Ut)}const Z=i.enabledFeatures;if(Z&&Z.includes("depth-sensing")){const ot=u.getDepthInformation(gt[0]);ot&&ot.isValid&&ot.texture&&_.init(t,ot,i.renderState)}}for(let gt=0;gt<v.length;gt++){const I=x[gt],Z=v[gt];I!==null&&Z!==void 0&&Z.update(I,nt,l||o)}rt&&rt(X,nt),nt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:nt}),m=null}const $t=new Zu;$t.setAnimationLoop(wt),this.setAnimationLoop=function(X){rt=X},this.dispose=function(){}}}const gi=new fn,Iv=new Zt;function Dv(s,t){function e(g,d){g.matrixAutoUpdate===!0&&g.updateMatrix(),d.value.copy(g.matrix)}function n(g,d){d.color.getRGB(g.fogColor.value,ju(s)),d.isFog?(g.fogNear.value=d.near,g.fogFar.value=d.far):d.isFogExp2&&(g.fogDensity.value=d.density)}function i(g,d,M,v,x){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(g,d):d.isMeshToonMaterial?(r(g,d),u(g,d)):d.isMeshPhongMaterial?(r(g,d),h(g,d)):d.isMeshStandardMaterial?(r(g,d),f(g,d),d.isMeshPhysicalMaterial&&p(g,d,x)):d.isMeshMatcapMaterial?(r(g,d),m(g,d)):d.isMeshDepthMaterial?r(g,d):d.isMeshDistanceMaterial?(r(g,d),_(g,d)):d.isMeshNormalMaterial?r(g,d):d.isLineBasicMaterial?(o(g,d),d.isLineDashedMaterial&&a(g,d)):d.isPointsMaterial?c(g,d,M,v):d.isSpriteMaterial?l(g,d):d.isShadowMaterial?(g.color.value.copy(d.color),g.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(g,d){g.opacity.value=d.opacity,d.color&&g.diffuse.value.copy(d.color),d.emissive&&g.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(g.map.value=d.map,e(d.map,g.mapTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,e(d.alphaMap,g.alphaMapTransform)),d.bumpMap&&(g.bumpMap.value=d.bumpMap,e(d.bumpMap,g.bumpMapTransform),g.bumpScale.value=d.bumpScale,d.side===We&&(g.bumpScale.value*=-1)),d.normalMap&&(g.normalMap.value=d.normalMap,e(d.normalMap,g.normalMapTransform),g.normalScale.value.copy(d.normalScale),d.side===We&&g.normalScale.value.negate()),d.displacementMap&&(g.displacementMap.value=d.displacementMap,e(d.displacementMap,g.displacementMapTransform),g.displacementScale.value=d.displacementScale,g.displacementBias.value=d.displacementBias),d.emissiveMap&&(g.emissiveMap.value=d.emissiveMap,e(d.emissiveMap,g.emissiveMapTransform)),d.specularMap&&(g.specularMap.value=d.specularMap,e(d.specularMap,g.specularMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest);const M=t.get(d),v=M.envMap,x=M.envMapRotation;v&&(g.envMap.value=v,gi.copy(x),gi.x*=-1,gi.y*=-1,gi.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(gi.y*=-1,gi.z*=-1),g.envMapRotation.value.setFromMatrix4(Iv.makeRotationFromEuler(gi)),g.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=d.reflectivity,g.ior.value=d.ior,g.refractionRatio.value=d.refractionRatio),d.lightMap&&(g.lightMap.value=d.lightMap,g.lightMapIntensity.value=d.lightMapIntensity,e(d.lightMap,g.lightMapTransform)),d.aoMap&&(g.aoMap.value=d.aoMap,g.aoMapIntensity.value=d.aoMapIntensity,e(d.aoMap,g.aoMapTransform))}function o(g,d){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,d.map&&(g.map.value=d.map,e(d.map,g.mapTransform))}function a(g,d){g.dashSize.value=d.dashSize,g.totalSize.value=d.dashSize+d.gapSize,g.scale.value=d.scale}function c(g,d,M,v){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,g.size.value=d.size*M,g.scale.value=v*.5,d.map&&(g.map.value=d.map,e(d.map,g.uvTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,e(d.alphaMap,g.alphaMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest)}function l(g,d){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,g.rotation.value=d.rotation,d.map&&(g.map.value=d.map,e(d.map,g.mapTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,e(d.alphaMap,g.alphaMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest)}function h(g,d){g.specular.value.copy(d.specular),g.shininess.value=Math.max(d.shininess,1e-4)}function u(g,d){d.gradientMap&&(g.gradientMap.value=d.gradientMap)}function f(g,d){g.metalness.value=d.metalness,d.metalnessMap&&(g.metalnessMap.value=d.metalnessMap,e(d.metalnessMap,g.metalnessMapTransform)),g.roughness.value=d.roughness,d.roughnessMap&&(g.roughnessMap.value=d.roughnessMap,e(d.roughnessMap,g.roughnessMapTransform)),d.envMap&&(g.envMapIntensity.value=d.envMapIntensity)}function p(g,d,M){g.ior.value=d.ior,d.sheen>0&&(g.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),g.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(g.sheenColorMap.value=d.sheenColorMap,e(d.sheenColorMap,g.sheenColorMapTransform)),d.sheenRoughnessMap&&(g.sheenRoughnessMap.value=d.sheenRoughnessMap,e(d.sheenRoughnessMap,g.sheenRoughnessMapTransform))),d.clearcoat>0&&(g.clearcoat.value=d.clearcoat,g.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(g.clearcoatMap.value=d.clearcoatMap,e(d.clearcoatMap,g.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,e(d.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(g.clearcoatNormalMap.value=d.clearcoatNormalMap,e(d.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===We&&g.clearcoatNormalScale.value.negate())),d.dispersion>0&&(g.dispersion.value=d.dispersion),d.iridescence>0&&(g.iridescence.value=d.iridescence,g.iridescenceIOR.value=d.iridescenceIOR,g.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(g.iridescenceMap.value=d.iridescenceMap,e(d.iridescenceMap,g.iridescenceMapTransform)),d.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=d.iridescenceThicknessMap,e(d.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),d.transmission>0&&(g.transmission.value=d.transmission,g.transmissionSamplerMap.value=M.texture,g.transmissionSamplerSize.value.set(M.width,M.height),d.transmissionMap&&(g.transmissionMap.value=d.transmissionMap,e(d.transmissionMap,g.transmissionMapTransform)),g.thickness.value=d.thickness,d.thicknessMap&&(g.thicknessMap.value=d.thicknessMap,e(d.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=d.attenuationDistance,g.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(g.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(g.anisotropyMap.value=d.anisotropyMap,e(d.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=d.specularIntensity,g.specularColor.value.copy(d.specularColor),d.specularColorMap&&(g.specularColorMap.value=d.specularColorMap,e(d.specularColorMap,g.specularColorMapTransform)),d.specularIntensityMap&&(g.specularIntensityMap.value=d.specularIntensityMap,e(d.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,d){d.matcap&&(g.matcap.value=d.matcap)}function _(g,d){const M=t.get(d).light;g.referencePosition.value.setFromMatrixPosition(M.matrixWorld),g.nearDistance.value=M.shadow.camera.near,g.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Uv(s,t,e,n){let i={},r={},o=[];const a=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function c(M,v){const x=v.program;n.uniformBlockBinding(M,x)}function l(M,v){let x=i[M.id];x===void 0&&(m(M),x=h(M),i[M.id]=x,M.addEventListener("dispose",g));const A=v.program;n.updateUBOMapping(M,A);const E=t.render.frame;r[M.id]!==E&&(f(M),r[M.id]=E)}function h(M){const v=u();M.__bindingPointIndex=v;const x=s.createBuffer(),A=M.__size,E=M.usage;return s.bindBuffer(s.UNIFORM_BUFFER,x),s.bufferData(s.UNIFORM_BUFFER,A,E),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,v,x),x}function u(){for(let M=0;M<a;M++)if(o.indexOf(M)===-1)return o.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(M){const v=i[M.id],x=M.uniforms,A=M.__cache;s.bindBuffer(s.UNIFORM_BUFFER,v);for(let E=0,w=x.length;E<w;E++){const R=Array.isArray(x[E])?x[E]:[x[E]];for(let b=0,y=R.length;b<y;b++){const P=R[b];if(p(P,E,b,A)===!0){const N=P.__offset,O=Array.isArray(P.value)?P.value:[P.value];let B=0;for(let q=0;q<O.length;q++){const W=O[q],Y=_(W);typeof W=="number"||typeof W=="boolean"?(P.__data[0]=W,s.bufferSubData(s.UNIFORM_BUFFER,N+B,P.__data)):W.isMatrix3?(P.__data[0]=W.elements[0],P.__data[1]=W.elements[1],P.__data[2]=W.elements[2],P.__data[3]=0,P.__data[4]=W.elements[3],P.__data[5]=W.elements[4],P.__data[6]=W.elements[5],P.__data[7]=0,P.__data[8]=W.elements[6],P.__data[9]=W.elements[7],P.__data[10]=W.elements[8],P.__data[11]=0):(W.toArray(P.__data,B),B+=Y.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,N,P.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function p(M,v,x,A){const E=M.value,w=v+"_"+x;if(A[w]===void 0)return typeof E=="number"||typeof E=="boolean"?A[w]=E:A[w]=E.clone(),!0;{const R=A[w];if(typeof E=="number"||typeof E=="boolean"){if(R!==E)return A[w]=E,!0}else if(R.equals(E)===!1)return R.copy(E),!0}return!1}function m(M){const v=M.uniforms;let x=0;const A=16;for(let w=0,R=v.length;w<R;w++){const b=Array.isArray(v[w])?v[w]:[v[w]];for(let y=0,P=b.length;y<P;y++){const N=b[y],O=Array.isArray(N.value)?N.value:[N.value];for(let B=0,q=O.length;B<q;B++){const W=O[B],Y=_(W),z=x%A,Q=z%Y.boundary,tt=z+Q;x+=Q,tt!==0&&A-tt<Y.storage&&(x+=A-tt),N.__data=new Float32Array(Y.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=x,x+=Y.storage}}}const E=x%A;return E>0&&(x+=A-E),M.__size=x,M.__cache={},this}function _(M){const v={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(v.boundary=4,v.storage=4):M.isVector2?(v.boundary=8,v.storage=8):M.isVector3||M.isColor?(v.boundary=16,v.storage=12):M.isVector4?(v.boundary=16,v.storage=16):M.isMatrix3?(v.boundary=48,v.storage=48):M.isMatrix4?(v.boundary=64,v.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),v}function g(M){const v=M.target;v.removeEventListener("dispose",g);const x=o.indexOf(v.__bindingPointIndex);o.splice(x,1),s.deleteBuffer(i[v.id]),delete i[v.id],delete r[v.id]}function d(){for(const M in i)s.deleteBuffer(i[M]);o=[],i={},r={}}return{bind:c,update:l,dispose:d}}class Nv{constructor(t={}){const{canvas:e=bp(),context:n=null,depth:i=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;const m=new Uint32Array(4),_=new Int32Array(4);let g=null,d=null;const M=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Oe,this.toneMapping=oi,this.toneMappingExposure=1;const x=this;let A=!1,E=0,w=0,R=null,b=-1,y=null;const P=new oe,N=new oe;let O=null;const B=new kt(0);let q=0,W=e.width,Y=e.height,z=1,Q=null,tt=null;const rt=new oe(0,0,W,Y),wt=new oe(0,0,W,Y);let $t=!1;const X=new Cc;let nt=!1,gt=!1;const I=new Zt,Z=new Zt,ot=new L,lt=new oe,Pt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Ut=!1;function ie(){return R===null?z:1}let U=n;function Pe(T,F){return e.getContext(T,F)}try{const T={alpha:!0,depth:i,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${gc}`),e.addEventListener("webglcontextlost",J,!1),e.addEventListener("webglcontextrestored",dt,!1),e.addEventListener("webglcontextcreationerror",ut,!1),U===null){const F="webgl2";if(U=Pe(F,T),U===null)throw Pe(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let Ht,qt,At,he,Ct,C,S,V,K,et,j,Tt,ht,mt,jt,it,_t,Lt,Nt,vt,Yt,Gt,ce,D;function ct(){Ht=new Bg(U),Ht.init(),Gt=new Ev(U,Ht),qt=new Ug(U,Ht,t,Gt),At=new Sv(U,Ht),qt.reverseDepthBuffer&&f&&At.buffers.depth.setReversed(!0),he=new Gg(U),Ct=new av,C=new Tv(U,Ht,At,Ct,qt,Gt,he),S=new Og(x),V=new zg(x),K=new Kp(U),ce=new Ig(U,K),et=new Vg(U,K,he,ce),j=new Xg(U,et,K,he),Nt=new Wg(U,qt,C),it=new Ng(Ct),Tt=new ov(x,S,V,Ht,qt,ce,it),ht=new Dv(x,Ct),mt=new lv,jt=new mv(Ht),Lt=new Lg(x,S,V,At,j,p,c),_t=new yv(x,j,qt),D=new Uv(U,he,qt,At),vt=new Dg(U,Ht,he),Yt=new Hg(U,Ht,he),he.programs=Tt.programs,x.capabilities=qt,x.extensions=Ht,x.properties=Ct,x.renderLists=mt,x.shadowMap=_t,x.state=At,x.info=he}ct();const $=new Lv(x,U);this.xr=$,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){const T=Ht.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=Ht.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(T){T!==void 0&&(z=T,this.setSize(W,Y,!1))},this.getSize=function(T){return T.set(W,Y)},this.setSize=function(T,F,H=!0){if($.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=T,Y=F,e.width=Math.floor(T*z),e.height=Math.floor(F*z),H===!0&&(e.style.width=T+"px",e.style.height=F+"px"),this.setViewport(0,0,T,F)},this.getDrawingBufferSize=function(T){return T.set(W*z,Y*z).floor()},this.setDrawingBufferSize=function(T,F,H){W=T,Y=F,z=H,e.width=Math.floor(T*H),e.height=Math.floor(F*H),this.setViewport(0,0,T,F)},this.getCurrentViewport=function(T){return T.copy(P)},this.getViewport=function(T){return T.copy(rt)},this.setViewport=function(T,F,H,G){T.isVector4?rt.set(T.x,T.y,T.z,T.w):rt.set(T,F,H,G),At.viewport(P.copy(rt).multiplyScalar(z).round())},this.getScissor=function(T){return T.copy(wt)},this.setScissor=function(T,F,H,G){T.isVector4?wt.set(T.x,T.y,T.z,T.w):wt.set(T,F,H,G),At.scissor(N.copy(wt).multiplyScalar(z).round())},this.getScissorTest=function(){return $t},this.setScissorTest=function(T){At.setScissorTest($t=T)},this.setOpaqueSort=function(T){Q=T},this.setTransparentSort=function(T){tt=T},this.getClearColor=function(T){return T.copy(Lt.getClearColor())},this.setClearColor=function(){Lt.setClearColor.apply(Lt,arguments)},this.getClearAlpha=function(){return Lt.getClearAlpha()},this.setClearAlpha=function(){Lt.setClearAlpha.apply(Lt,arguments)},this.clear=function(T=!0,F=!0,H=!0){let G=0;if(T){let k=!1;if(R!==null){const st=R.texture.format;k=st===Ec||st===Tc||st===bc}if(k){const st=R.texture.type,ft=st===Vn||st===Ci||st===qs||st===us||st===yc||st===Mc,yt=Lt.getClearColor(),Mt=Lt.getClearAlpha(),Ot=yt.r,Bt=yt.g,St=yt.b;ft?(m[0]=Ot,m[1]=Bt,m[2]=St,m[3]=Mt,U.clearBufferuiv(U.COLOR,0,m)):(_[0]=Ot,_[1]=Bt,_[2]=St,_[3]=Mt,U.clearBufferiv(U.COLOR,0,_))}else G|=U.COLOR_BUFFER_BIT}F&&(G|=U.DEPTH_BUFFER_BIT),H&&(G|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),U.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",J,!1),e.removeEventListener("webglcontextrestored",dt,!1),e.removeEventListener("webglcontextcreationerror",ut,!1),mt.dispose(),jt.dispose(),Ct.dispose(),S.dispose(),V.dispose(),j.dispose(),ce.dispose(),D.dispose(),Tt.dispose(),$.dispose(),$.removeEventListener("sessionstart",Fc),$.removeEventListener("sessionend",kc),hi.stop()};function J(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),A=!0}function dt(){console.log("THREE.WebGLRenderer: Context Restored."),A=!1;const T=he.autoReset,F=_t.enabled,H=_t.autoUpdate,G=_t.needsUpdate,k=_t.type;ct(),he.autoReset=T,_t.enabled=F,_t.autoUpdate=H,_t.needsUpdate=G,_t.type=k}function ut(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function zt(T){const F=T.target;F.removeEventListener("dispose",zt),me(F)}function me(T){Le(T),Ct.remove(T)}function Le(T){const F=Ct.get(T).programs;F!==void 0&&(F.forEach(function(H){Tt.releaseProgram(H)}),T.isShaderMaterial&&Tt.releaseShaderCache(T))}this.renderBufferDirect=function(T,F,H,G,k,st){F===null&&(F=Pt);const ft=k.isMesh&&k.matrixWorld.determinant()<0,yt=xf(T,F,H,G,k);At.setMaterial(G,ft);let Mt=H.index,Ot=1;if(G.wireframe===!0){if(Mt=et.getWireframeAttribute(H),Mt===void 0)return;Ot=2}const Bt=H.drawRange,St=H.attributes.position;let Jt=Bt.start*Ot,le=(Bt.start+Bt.count)*Ot;st!==null&&(Jt=Math.max(Jt,st.start*Ot),le=Math.min(le,(st.start+st.count)*Ot)),Mt!==null?(Jt=Math.max(Jt,0),le=Math.min(le,Mt.count)):St!=null&&(Jt=Math.max(Jt,0),le=Math.min(le,St.count));const ue=le-Jt;if(ue<0||ue===1/0)return;ce.setup(k,G,yt,H,Mt);let $e,Qt=vt;if(Mt!==null&&($e=K.get(Mt),Qt=Yt,Qt.setIndex($e)),k.isMesh)G.wireframe===!0?(At.setLineWidth(G.wireframeLinewidth*ie()),Qt.setMode(U.LINES)):Qt.setMode(U.TRIANGLES);else if(k.isLine){let Et=G.linewidth;Et===void 0&&(Et=1),At.setLineWidth(Et*ie()),k.isLineSegments?Qt.setMode(U.LINES):k.isLineLoop?Qt.setMode(U.LINE_LOOP):Qt.setMode(U.LINE_STRIP)}else k.isPoints?Qt.setMode(U.POINTS):k.isSprite&&Qt.setMode(U.TRIANGLES);if(k.isBatchedMesh)if(k._multiDrawInstances!==null)Qt.renderMultiDrawInstances(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount,k._multiDrawInstances);else if(Ht.get("WEBGL_multi_draw"))Qt.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{const Et=k._multiDrawStarts,An=k._multiDrawCounts,te=k._multiDrawCount,mn=Mt?K.get(Mt).bytesPerElement:1,Ui=Ct.get(G).currentProgram.getUniforms();for(let Je=0;Je<te;Je++)Ui.setValue(U,"_gl_DrawID",Je),Qt.render(Et[Je]/mn,An[Je])}else if(k.isInstancedMesh)Qt.renderInstances(Jt,ue,k.count);else if(H.isInstancedBufferGeometry){const Et=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,An=Math.min(H.instanceCount,Et);Qt.renderInstances(Jt,ue,An)}else Qt.render(Jt,ue)};function ee(T,F,H){T.transparent===!0&&T.side===cn&&T.forceSinglePass===!1?(T.side=We,T.needsUpdate=!0,Zs(T,F,H),T.side=ci,T.needsUpdate=!0,Zs(T,F,H),T.side=cn):Zs(T,F,H)}this.compile=function(T,F,H=null){H===null&&(H=T),d=jt.get(H),d.init(F),v.push(d),H.traverseVisible(function(k){k.isLight&&k.layers.test(F.layers)&&(d.pushLight(k),k.castShadow&&d.pushShadow(k))}),T!==H&&T.traverseVisible(function(k){k.isLight&&k.layers.test(F.layers)&&(d.pushLight(k),k.castShadow&&d.pushShadow(k))}),d.setupLights();const G=new Set;return T.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;const st=k.material;if(st)if(Array.isArray(st))for(let ft=0;ft<st.length;ft++){const yt=st[ft];ee(yt,H,k),G.add(yt)}else ee(st,H,k),G.add(st)}),v.pop(),d=null,G},this.compileAsync=function(T,F,H=null){const G=this.compile(T,F,H);return new Promise(k=>{function st(){if(G.forEach(function(ft){Ct.get(ft).currentProgram.isReady()&&G.delete(ft)}),G.size===0){k(T);return}setTimeout(st,10)}Ht.get("KHR_parallel_shader_compile")!==null?st():setTimeout(st,10)})};let pn=null;function Cn(T){pn&&pn(T)}function Fc(){hi.stop()}function kc(){hi.start()}const hi=new Zu;hi.setAnimationLoop(Cn),typeof self<"u"&&hi.setContext(self),this.setAnimationLoop=function(T){pn=T,$.setAnimationLoop(T),T===null?hi.stop():hi.start()},$.addEventListener("sessionstart",Fc),$.addEventListener("sessionend",kc),this.render=function(T,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),$.enabled===!0&&$.isPresenting===!0&&($.cameraAutoUpdate===!0&&$.updateCamera(F),F=$.getCamera()),T.isScene===!0&&T.onBeforeRender(x,T,F,R),d=jt.get(T,v.length),d.init(F),v.push(d),Z.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),X.setFromProjectionMatrix(Z),gt=this.localClippingEnabled,nt=it.init(this.clippingPlanes,gt),g=mt.get(T,M.length),g.init(),M.push(g),$.enabled===!0&&$.isPresenting===!0){const st=x.xr.getDepthSensingMesh();st!==null&&mo(st,F,-1/0,x.sortObjects)}mo(T,F,0,x.sortObjects),g.finish(),x.sortObjects===!0&&g.sort(Q,tt),Ut=$.enabled===!1||$.isPresenting===!1||$.hasDepthSensing()===!1,Ut&&Lt.addToRenderList(g,T),this.info.render.frame++,nt===!0&&it.beginShadows();const H=d.state.shadowsArray;_t.render(H,T,F),nt===!0&&it.endShadows(),this.info.autoReset===!0&&this.info.reset();const G=g.opaque,k=g.transmissive;if(d.setupLights(),F.isArrayCamera){const st=F.cameras;if(k.length>0)for(let ft=0,yt=st.length;ft<yt;ft++){const Mt=st[ft];Bc(G,k,T,Mt)}Ut&&Lt.render(T);for(let ft=0,yt=st.length;ft<yt;ft++){const Mt=st[ft];zc(g,T,Mt,Mt.viewport)}}else k.length>0&&Bc(G,k,T,F),Ut&&Lt.render(T),zc(g,T,F);R!==null&&(C.updateMultisampleRenderTarget(R),C.updateRenderTargetMipmap(R)),T.isScene===!0&&T.onAfterRender(x,T,F),ce.resetDefaultState(),b=-1,y=null,v.pop(),v.length>0?(d=v[v.length-1],nt===!0&&it.setGlobalState(x.clippingPlanes,d.state.camera)):d=null,M.pop(),M.length>0?g=M[M.length-1]:g=null};function mo(T,F,H,G){if(T.visible===!1)return;if(T.layers.test(F.layers)){if(T.isGroup)H=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(F);else if(T.isLight)d.pushLight(T),T.castShadow&&d.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||X.intersectsSprite(T)){G&&lt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Z);const ft=j.update(T),yt=T.material;yt.visible&&g.push(T,ft,yt,H,lt.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||X.intersectsObject(T))){const ft=j.update(T),yt=T.material;if(G&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),lt.copy(T.boundingSphere.center)):(ft.boundingSphere===null&&ft.computeBoundingSphere(),lt.copy(ft.boundingSphere.center)),lt.applyMatrix4(T.matrixWorld).applyMatrix4(Z)),Array.isArray(yt)){const Mt=ft.groups;for(let Ot=0,Bt=Mt.length;Ot<Bt;Ot++){const St=Mt[Ot],Jt=yt[St.materialIndex];Jt&&Jt.visible&&g.push(T,ft,Jt,H,lt.z,St)}}else yt.visible&&g.push(T,ft,yt,H,lt.z,null)}}const st=T.children;for(let ft=0,yt=st.length;ft<yt;ft++)mo(st[ft],F,H,G)}function zc(T,F,H,G){const k=T.opaque,st=T.transmissive,ft=T.transparent;d.setupLightsView(H),nt===!0&&it.setGlobalState(x.clippingPlanes,H),G&&At.viewport(P.copy(G)),k.length>0&&Js(k,F,H),st.length>0&&Js(st,F,H),ft.length>0&&Js(ft,F,H),At.buffers.depth.setTest(!0),At.buffers.depth.setMask(!0),At.buffers.color.setMask(!0),At.setPolygonOffset(!1)}function Bc(T,F,H,G){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[G.id]===void 0&&(d.state.transmissionRenderTarget[G.id]=new Ai(1,1,{generateMipmaps:!0,type:Ht.has("EXT_color_buffer_half_float")||Ht.has("EXT_color_buffer_float")?js:Vn,minFilter:Ti,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Kt.workingColorSpace}));const st=d.state.transmissionRenderTarget[G.id],ft=G.viewport||P;st.setSize(ft.z,ft.w);const yt=x.getRenderTarget();x.setRenderTarget(st),x.getClearColor(B),q=x.getClearAlpha(),q<1&&x.setClearColor(16777215,.5),x.clear(),Ut&&Lt.render(H);const Mt=x.toneMapping;x.toneMapping=oi;const Ot=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),d.setupLightsView(G),nt===!0&&it.setGlobalState(x.clippingPlanes,G),Js(T,H,G),C.updateMultisampleRenderTarget(st),C.updateRenderTargetMipmap(st),Ht.has("WEBGL_multisampled_render_to_texture")===!1){let Bt=!1;for(let St=0,Jt=F.length;St<Jt;St++){const le=F[St],ue=le.object,$e=le.geometry,Qt=le.material,Et=le.group;if(Qt.side===cn&&ue.layers.test(G.layers)){const An=Qt.side;Qt.side=We,Qt.needsUpdate=!0,Vc(ue,H,G,$e,Qt,Et),Qt.side=An,Qt.needsUpdate=!0,Bt=!0}}Bt===!0&&(C.updateMultisampleRenderTarget(st),C.updateRenderTargetMipmap(st))}x.setRenderTarget(yt),x.setClearColor(B,q),Ot!==void 0&&(G.viewport=Ot),x.toneMapping=Mt}function Js(T,F,H){const G=F.isScene===!0?F.overrideMaterial:null;for(let k=0,st=T.length;k<st;k++){const ft=T[k],yt=ft.object,Mt=ft.geometry,Ot=G===null?ft.material:G,Bt=ft.group;yt.layers.test(H.layers)&&Vc(yt,F,H,Mt,Ot,Bt)}}function Vc(T,F,H,G,k,st){T.onBeforeRender(x,F,H,G,k,st),T.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),k.onBeforeRender(x,F,H,G,T,st),k.transparent===!0&&k.side===cn&&k.forceSinglePass===!1?(k.side=We,k.needsUpdate=!0,x.renderBufferDirect(H,F,G,k,T,st),k.side=ci,k.needsUpdate=!0,x.renderBufferDirect(H,F,G,k,T,st),k.side=cn):x.renderBufferDirect(H,F,G,k,T,st),T.onAfterRender(x,F,H,G,k,st)}function Zs(T,F,H){F.isScene!==!0&&(F=Pt);const G=Ct.get(T),k=d.state.lights,st=d.state.shadowsArray,ft=k.state.version,yt=Tt.getParameters(T,k.state,st,F,H),Mt=Tt.getProgramCacheKey(yt);let Ot=G.programs;G.environment=T.isMeshStandardMaterial?F.environment:null,G.fog=F.fog,G.envMap=(T.isMeshStandardMaterial?V:S).get(T.envMap||G.environment),G.envMapRotation=G.environment!==null&&T.envMap===null?F.environmentRotation:T.envMapRotation,Ot===void 0&&(T.addEventListener("dispose",zt),Ot=new Map,G.programs=Ot);let Bt=Ot.get(Mt);if(Bt!==void 0){if(G.currentProgram===Bt&&G.lightsStateVersion===ft)return Gc(T,yt),Bt}else yt.uniforms=Tt.getUniforms(T),T.onBeforeCompile(yt,x),Bt=Tt.acquireProgram(yt,Mt),Ot.set(Mt,Bt),G.uniforms=yt.uniforms;const St=G.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(St.clippingPlanes=it.uniform),Gc(T,yt),G.needsLights=Mf(T),G.lightsStateVersion=ft,G.needsLights&&(St.ambientLightColor.value=k.state.ambient,St.lightProbe.value=k.state.probe,St.directionalLights.value=k.state.directional,St.directionalLightShadows.value=k.state.directionalShadow,St.spotLights.value=k.state.spot,St.spotLightShadows.value=k.state.spotShadow,St.rectAreaLights.value=k.state.rectArea,St.ltc_1.value=k.state.rectAreaLTC1,St.ltc_2.value=k.state.rectAreaLTC2,St.pointLights.value=k.state.point,St.pointLightShadows.value=k.state.pointShadow,St.hemisphereLights.value=k.state.hemi,St.directionalShadowMap.value=k.state.directionalShadowMap,St.directionalShadowMatrix.value=k.state.directionalShadowMatrix,St.spotShadowMap.value=k.state.spotShadowMap,St.spotLightMatrix.value=k.state.spotLightMatrix,St.spotLightMap.value=k.state.spotLightMap,St.pointShadowMap.value=k.state.pointShadowMap,St.pointShadowMatrix.value=k.state.pointShadowMatrix),G.currentProgram=Bt,G.uniformsList=null,Bt}function Hc(T){if(T.uniformsList===null){const F=T.currentProgram.getUniforms();T.uniformsList=$r.seqWithValue(F.seq,T.uniforms)}return T.uniformsList}function Gc(T,F){const H=Ct.get(T);H.outputColorSpace=F.outputColorSpace,H.batching=F.batching,H.batchingColor=F.batchingColor,H.instancing=F.instancing,H.instancingColor=F.instancingColor,H.instancingMorph=F.instancingMorph,H.skinning=F.skinning,H.morphTargets=F.morphTargets,H.morphNormals=F.morphNormals,H.morphColors=F.morphColors,H.morphTargetsCount=F.morphTargetsCount,H.numClippingPlanes=F.numClippingPlanes,H.numIntersection=F.numClipIntersection,H.vertexAlphas=F.vertexAlphas,H.vertexTangents=F.vertexTangents,H.toneMapping=F.toneMapping}function xf(T,F,H,G,k){F.isScene!==!0&&(F=Pt),C.resetTextureUnits();const st=F.fog,ft=G.isMeshStandardMaterial?F.environment:null,yt=R===null?x.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:ms,Mt=(G.isMeshStandardMaterial?V:S).get(G.envMap||ft),Ot=G.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,Bt=!!H.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),St=!!H.morphAttributes.position,Jt=!!H.morphAttributes.normal,le=!!H.morphAttributes.color;let ue=oi;G.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(ue=x.toneMapping);const $e=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,Qt=$e!==void 0?$e.length:0,Et=Ct.get(G),An=d.state.lights;if(nt===!0&&(gt===!0||T!==y)){const rn=T===y&&G.id===b;it.setState(G,T,rn)}let te=!1;G.version===Et.__version?(Et.needsLights&&Et.lightsStateVersion!==An.state.version||Et.outputColorSpace!==yt||k.isBatchedMesh&&Et.batching===!1||!k.isBatchedMesh&&Et.batching===!0||k.isBatchedMesh&&Et.batchingColor===!0&&k.colorTexture===null||k.isBatchedMesh&&Et.batchingColor===!1&&k.colorTexture!==null||k.isInstancedMesh&&Et.instancing===!1||!k.isInstancedMesh&&Et.instancing===!0||k.isSkinnedMesh&&Et.skinning===!1||!k.isSkinnedMesh&&Et.skinning===!0||k.isInstancedMesh&&Et.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Et.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&Et.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&Et.instancingMorph===!1&&k.morphTexture!==null||Et.envMap!==Mt||G.fog===!0&&Et.fog!==st||Et.numClippingPlanes!==void 0&&(Et.numClippingPlanes!==it.numPlanes||Et.numIntersection!==it.numIntersection)||Et.vertexAlphas!==Ot||Et.vertexTangents!==Bt||Et.morphTargets!==St||Et.morphNormals!==Jt||Et.morphColors!==le||Et.toneMapping!==ue||Et.morphTargetsCount!==Qt)&&(te=!0):(te=!0,Et.__version=G.version);let mn=Et.currentProgram;te===!0&&(mn=Zs(G,F,k));let Ui=!1,Je=!1,xs=!1;const fe=mn.getUniforms(),Sn=Et.uniforms;if(At.useProgram(mn.program)&&(Ui=!0,Je=!0,xs=!0),G.id!==b&&(b=G.id,Je=!0),Ui||y!==T){At.buffers.depth.getReversed()?(I.copy(T.projectionMatrix),Ep(I),wp(I),fe.setValue(U,"projectionMatrix",I)):fe.setValue(U,"projectionMatrix",T.projectionMatrix),fe.setValue(U,"viewMatrix",T.matrixWorldInverse);const Gn=fe.map.cameraPosition;Gn!==void 0&&Gn.setValue(U,ot.setFromMatrixPosition(T.matrixWorld)),qt.logarithmicDepthBuffer&&fe.setValue(U,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&fe.setValue(U,"isOrthographic",T.isOrthographicCamera===!0),y!==T&&(y=T,Je=!0,xs=!0)}if(k.isSkinnedMesh){fe.setOptional(U,k,"bindMatrix"),fe.setOptional(U,k,"bindMatrixInverse");const rn=k.skeleton;rn&&(rn.boneTexture===null&&rn.computeBoneTexture(),fe.setValue(U,"boneTexture",rn.boneTexture,C))}k.isBatchedMesh&&(fe.setOptional(U,k,"batchingTexture"),fe.setValue(U,"batchingTexture",k._matricesTexture,C),fe.setOptional(U,k,"batchingIdTexture"),fe.setValue(U,"batchingIdTexture",k._indirectTexture,C),fe.setOptional(U,k,"batchingColorTexture"),k._colorsTexture!==null&&fe.setValue(U,"batchingColorTexture",k._colorsTexture,C));const ys=H.morphAttributes;if((ys.position!==void 0||ys.normal!==void 0||ys.color!==void 0)&&Nt.update(k,H,mn),(Je||Et.receiveShadow!==k.receiveShadow)&&(Et.receiveShadow=k.receiveShadow,fe.setValue(U,"receiveShadow",k.receiveShadow)),G.isMeshGouraudMaterial&&G.envMap!==null&&(Sn.envMap.value=Mt,Sn.flipEnvMap.value=Mt.isCubeTexture&&Mt.isRenderTargetTexture===!1?-1:1),G.isMeshStandardMaterial&&G.envMap===null&&F.environment!==null&&(Sn.envMapIntensity.value=F.environmentIntensity),Je&&(fe.setValue(U,"toneMappingExposure",x.toneMappingExposure),Et.needsLights&&yf(Sn,xs),st&&G.fog===!0&&ht.refreshFogUniforms(Sn,st),ht.refreshMaterialUniforms(Sn,G,z,Y,d.state.transmissionRenderTarget[T.id]),$r.upload(U,Hc(Et),Sn,C)),G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&($r.upload(U,Hc(Et),Sn,C),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&fe.setValue(U,"center",k.center),fe.setValue(U,"modelViewMatrix",k.modelViewMatrix),fe.setValue(U,"normalMatrix",k.normalMatrix),fe.setValue(U,"modelMatrix",k.matrixWorld),G.isShaderMaterial||G.isRawShaderMaterial){const rn=G.uniformsGroups;for(let Gn=0,Wn=rn.length;Gn<Wn;Gn++){const Wc=rn[Gn];D.update(Wc,mn),D.bind(Wc,mn)}}return mn}function yf(T,F){T.ambientLightColor.needsUpdate=F,T.lightProbe.needsUpdate=F,T.directionalLights.needsUpdate=F,T.directionalLightShadows.needsUpdate=F,T.pointLights.needsUpdate=F,T.pointLightShadows.needsUpdate=F,T.spotLights.needsUpdate=F,T.spotLightShadows.needsUpdate=F,T.rectAreaLights.needsUpdate=F,T.hemisphereLights.needsUpdate=F}function Mf(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(T,F,H){Ct.get(T.texture).__webglTexture=F,Ct.get(T.depthTexture).__webglTexture=H;const G=Ct.get(T);G.__hasExternalTextures=!0,G.__autoAllocateDepthBuffer=H===void 0,G.__autoAllocateDepthBuffer||Ht.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),G.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(T,F){const H=Ct.get(T);H.__webglFramebuffer=F,H.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(T,F=0,H=0){R=T,E=F,w=H;let G=!0,k=null,st=!1,ft=!1;if(T){const Mt=Ct.get(T);if(Mt.__useDefaultFramebuffer!==void 0)At.bindFramebuffer(U.FRAMEBUFFER,null),G=!1;else if(Mt.__webglFramebuffer===void 0)C.setupRenderTarget(T);else if(Mt.__hasExternalTextures)C.rebindTextures(T,Ct.get(T.texture).__webglTexture,Ct.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const St=T.depthTexture;if(Mt.__boundDepthTexture!==St){if(St!==null&&Ct.has(St)&&(T.width!==St.image.width||T.height!==St.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");C.setupDepthRenderbuffer(T)}}const Ot=T.texture;(Ot.isData3DTexture||Ot.isDataArrayTexture||Ot.isCompressedArrayTexture)&&(ft=!0);const Bt=Ct.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Bt[F])?k=Bt[F][H]:k=Bt[F],st=!0):T.samples>0&&C.useMultisampledRTT(T)===!1?k=Ct.get(T).__webglMultisampledFramebuffer:Array.isArray(Bt)?k=Bt[H]:k=Bt,P.copy(T.viewport),N.copy(T.scissor),O=T.scissorTest}else P.copy(rt).multiplyScalar(z).floor(),N.copy(wt).multiplyScalar(z).floor(),O=$t;if(At.bindFramebuffer(U.FRAMEBUFFER,k)&&G&&At.drawBuffers(T,k),At.viewport(P),At.scissor(N),At.setScissorTest(O),st){const Mt=Ct.get(T.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+F,Mt.__webglTexture,H)}else if(ft){const Mt=Ct.get(T.texture),Ot=F||0;U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,Mt.__webglTexture,H||0,Ot)}b=-1},this.readRenderTargetPixels=function(T,F,H,G,k,st,ft){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let yt=Ct.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&ft!==void 0&&(yt=yt[ft]),yt){At.bindFramebuffer(U.FRAMEBUFFER,yt);try{const Mt=T.texture,Ot=Mt.format,Bt=Mt.type;if(!qt.textureFormatReadable(Ot)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!qt.textureTypeReadable(Bt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=T.width-G&&H>=0&&H<=T.height-k&&U.readPixels(F,H,G,k,Gt.convert(Ot),Gt.convert(Bt),st)}finally{const Mt=R!==null?Ct.get(R).__webglFramebuffer:null;At.bindFramebuffer(U.FRAMEBUFFER,Mt)}}},this.readRenderTargetPixelsAsync=async function(T,F,H,G,k,st,ft){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let yt=Ct.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&ft!==void 0&&(yt=yt[ft]),yt){const Mt=T.texture,Ot=Mt.format,Bt=Mt.type;if(!qt.textureFormatReadable(Ot))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!qt.textureTypeReadable(Bt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(F>=0&&F<=T.width-G&&H>=0&&H<=T.height-k){At.bindFramebuffer(U.FRAMEBUFFER,yt);const St=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,St),U.bufferData(U.PIXEL_PACK_BUFFER,st.byteLength,U.STREAM_READ),U.readPixels(F,H,G,k,Gt.convert(Ot),Gt.convert(Bt),0);const Jt=R!==null?Ct.get(R).__webglFramebuffer:null;At.bindFramebuffer(U.FRAMEBUFFER,Jt);const le=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await Tp(U,le,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,St),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,st),U.deleteBuffer(St),U.deleteSync(le),st}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(T,F=null,H=0){T.isTexture!==!0&&(ks("WebGLRenderer: copyFramebufferToTexture function signature has changed."),F=arguments[0]||null,T=arguments[1]);const G=Math.pow(2,-H),k=Math.floor(T.image.width*G),st=Math.floor(T.image.height*G),ft=F!==null?F.x:0,yt=F!==null?F.y:0;C.setTexture2D(T,0),U.copyTexSubImage2D(U.TEXTURE_2D,H,0,0,ft,yt,k,st),At.unbindTexture()},this.copyTextureToTexture=function(T,F,H=null,G=null,k=0){T.isTexture!==!0&&(ks("WebGLRenderer: copyTextureToTexture function signature has changed."),G=arguments[0]||null,T=arguments[1],F=arguments[2],k=arguments[3]||0,H=null);let st,ft,yt,Mt,Ot,Bt,St,Jt,le;const ue=T.isCompressedTexture?T.mipmaps[k]:T.image;H!==null?(st=H.max.x-H.min.x,ft=H.max.y-H.min.y,yt=H.isBox3?H.max.z-H.min.z:1,Mt=H.min.x,Ot=H.min.y,Bt=H.isBox3?H.min.z:0):(st=ue.width,ft=ue.height,yt=ue.depth||1,Mt=0,Ot=0,Bt=0),G!==null?(St=G.x,Jt=G.y,le=G.z):(St=0,Jt=0,le=0);const $e=Gt.convert(F.format),Qt=Gt.convert(F.type);let Et;F.isData3DTexture?(C.setTexture3D(F,0),Et=U.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(C.setTexture2DArray(F,0),Et=U.TEXTURE_2D_ARRAY):(C.setTexture2D(F,0),Et=U.TEXTURE_2D),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,F.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,F.unpackAlignment);const An=U.getParameter(U.UNPACK_ROW_LENGTH),te=U.getParameter(U.UNPACK_IMAGE_HEIGHT),mn=U.getParameter(U.UNPACK_SKIP_PIXELS),Ui=U.getParameter(U.UNPACK_SKIP_ROWS),Je=U.getParameter(U.UNPACK_SKIP_IMAGES);U.pixelStorei(U.UNPACK_ROW_LENGTH,ue.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,ue.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Mt),U.pixelStorei(U.UNPACK_SKIP_ROWS,Ot),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Bt);const xs=T.isDataArrayTexture||T.isData3DTexture,fe=F.isDataArrayTexture||F.isData3DTexture;if(T.isRenderTargetTexture||T.isDepthTexture){const Sn=Ct.get(T),ys=Ct.get(F),rn=Ct.get(Sn.__renderTarget),Gn=Ct.get(ys.__renderTarget);At.bindFramebuffer(U.READ_FRAMEBUFFER,rn.__webglFramebuffer),At.bindFramebuffer(U.DRAW_FRAMEBUFFER,Gn.__webglFramebuffer);for(let Wn=0;Wn<yt;Wn++)xs&&U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ct.get(T).__webglTexture,k,Bt+Wn),T.isDepthTexture?(fe&&U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ct.get(F).__webglTexture,k,le+Wn),U.blitFramebuffer(Mt,Ot,st,ft,St,Jt,st,ft,U.DEPTH_BUFFER_BIT,U.NEAREST)):fe?U.copyTexSubImage3D(Et,k,St,Jt,le+Wn,Mt,Ot,st,ft):U.copyTexSubImage2D(Et,k,St,Jt,le+Wn,Mt,Ot,st,ft);At.bindFramebuffer(U.READ_FRAMEBUFFER,null),At.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else fe?T.isDataTexture||T.isData3DTexture?U.texSubImage3D(Et,k,St,Jt,le,st,ft,yt,$e,Qt,ue.data):F.isCompressedArrayTexture?U.compressedTexSubImage3D(Et,k,St,Jt,le,st,ft,yt,$e,ue.data):U.texSubImage3D(Et,k,St,Jt,le,st,ft,yt,$e,Qt,ue):T.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,k,St,Jt,st,ft,$e,Qt,ue.data):T.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,k,St,Jt,ue.width,ue.height,$e,ue.data):U.texSubImage2D(U.TEXTURE_2D,k,St,Jt,st,ft,$e,Qt,ue);U.pixelStorei(U.UNPACK_ROW_LENGTH,An),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,te),U.pixelStorei(U.UNPACK_SKIP_PIXELS,mn),U.pixelStorei(U.UNPACK_SKIP_ROWS,Ui),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Je),k===0&&F.generateMipmaps&&U.generateMipmap(Et),At.unbindTexture()},this.copyTextureToTexture3D=function(T,F,H=null,G=null,k=0){return T.isTexture!==!0&&(ks("WebGLRenderer: copyTextureToTexture3D function signature has changed."),H=arguments[0]||null,G=arguments[1]||null,T=arguments[2],F=arguments[3],k=arguments[4]||0),ks('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(T,F,H,G,k)},this.initRenderTarget=function(T){Ct.get(T).__webglFramebuffer===void 0&&C.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?C.setTextureCube(T,0):T.isData3DTexture?C.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?C.setTexture2DArray(T,0):C.setTexture2D(T,0),At.unbindTexture()},this.resetState=function(){E=0,w=0,R=null,At.reset(),ce.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Fn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Kt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Kt._getUnpackColorSpace()}}class Rc{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new kt(t),this.near=e,this.far=n}clone(){return new Rc(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Ov extends pe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new fn,this.environmentIntensity=1,this.environmentRotation=new fn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Fv{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=ec,this.updateRanges=[],this.version=0,this.uuid=zn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=zn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=zn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Be=new L;class eo{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix4(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.applyNormalMatrix(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.transformDirection(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=xn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ne(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=ne(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ne(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ne(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ne(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=xn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=xn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=xn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=xn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ne(e,this.array),n=ne(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=ne(e,this.array),n=ne(n,this.array),i=ne(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ne(e,this.array),n=ne(n,this.array),i=ne(i,this.array),r=ne(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new Ke(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new eo(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class of extends li{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new kt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let ji;const As=new L,Ki=new L,Ji=new L,Zi=new Ft,Rs=new Ft,af=new Zt,Sr=new L,Ps=new L,br=new L,uh=new Ft,Ko=new Ft,fh=new Ft;class kv extends pe{constructor(t=new of){if(super(),this.isSprite=!0,this.type="Sprite",ji===void 0){ji=new Re;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Fv(e,5);ji.setIndex([0,1,2,0,2,3]),ji.setAttribute("position",new eo(n,3,0,!1)),ji.setAttribute("uv",new eo(n,2,3,!1))}this.geometry=ji,this.material=t,this.center=new Ft(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Ki.setFromMatrixScale(this.matrixWorld),af.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Ji.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Ki.multiplyScalar(-Ji.z);const n=this.material.rotation;let i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));const o=this.center;Tr(Sr.set(-.5,-.5,0),Ji,o,Ki,i,r),Tr(Ps.set(.5,-.5,0),Ji,o,Ki,i,r),Tr(br.set(.5,.5,0),Ji,o,Ki,i,r),uh.set(0,0),Ko.set(1,0),fh.set(1,1);let a=t.ray.intersectTriangle(Sr,Ps,br,!1,As);if(a===null&&(Tr(Ps.set(-.5,.5,0),Ji,o,Ki,i,r),Ko.set(0,1),a=t.ray.intersectTriangle(Sr,br,Ps,!1,As),a===null))return;const c=t.ray.origin.distanceTo(As);c<t.near||c>t.far||e.push({distance:c,point:As.clone(),uv:ln.getInterpolation(As,Sr,Ps,br,uh,Ko,fh,new Ft),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function Tr(s,t,e,n,i,r){Zi.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(Rs.x=r*Zi.x-i*Zi.y,Rs.y=i*Zi.x+r*Zi.y):Rs.copy(Zi),s.copy(t),s.x+=Rs.x,s.y+=Rs.y,s.applyMatrix4(af)}class zv extends Fe{constructor(t=null,e=1,n=1,i,r,o,a,c,l=sn,h=sn,u,f){super(null,o,a,c,l,h,i,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class dh extends Ke{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Qi=new Zt,ph=new Zt,Er=[],mh=new wn,Bv=new Zt,Ls=new It,Is=new Di;class Ds extends It{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new dh(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Bv)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new wn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Qi),mh.copy(t.boundingBox).applyMatrix4(Qi),this.boundingBox.union(mh)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Di),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Qi),Is.copy(t.boundingSphere).applyMatrix4(Qi),this.boundingSphere.union(Is)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=i[o+a]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(Ls.geometry=this.geometry,Ls.material=this.material,Ls.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Is.copy(this.boundingSphere),Is.applyMatrix4(n),t.ray.intersectsSphere(Is)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Qi),ph.multiplyMatrices(n,Qi),Ls.matrixWorld=ph,Ls.raycast(t,Er);for(let o=0,a=Er.length;o<a;o++){const c=Er[o];c.instanceId=r,c.object=this,e.push(c)}Er.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new dh(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new zv(new Float32Array(i*this.count),i,this.count,Sc,En));const r=this.morphTexture.source.data.data;let o=0;for(let l=0;l<n.length;l++)o+=n[l];const a=this.geometry.morphTargetsRelative?1:1-o,c=i*t;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class ic extends li{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new kt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const no=new L,io=new L,gh=new Zt,Us=new ni,wr=new Di,Jo=new L,_h=new L;class Vv extends pe{constructor(t=new Re,e=new ic){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)no.fromBufferAttribute(e,i-1),io.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=no.distanceTo(io);t.setAttribute("lineDistance",new ve(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),wr.copy(n.boundingSphere),wr.applyMatrix4(i),wr.radius+=r,t.ray.intersectsSphere(wr)===!1)return;gh.copy(i).invert(),Us.copy(t.ray).applyMatrix4(gh);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){const p=Math.max(0,o.start),m=Math.min(h.count,o.start+o.count);for(let _=p,g=m-1;_<g;_+=l){const d=h.getX(_),M=h.getX(_+1),v=Cr(this,t,Us,c,d,M);v&&e.push(v)}if(this.isLineLoop){const _=h.getX(m-1),g=h.getX(p),d=Cr(this,t,Us,c,_,g);d&&e.push(d)}}else{const p=Math.max(0,o.start),m=Math.min(f.count,o.start+o.count);for(let _=p,g=m-1;_<g;_+=l){const d=Cr(this,t,Us,c,_,_+1);d&&e.push(d)}if(this.isLineLoop){const _=Cr(this,t,Us,c,m-1,p);_&&e.push(_)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){const a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Cr(s,t,e,n,i,r){const o=s.geometry.attributes.position;if(no.fromBufferAttribute(o,i),io.fromBufferAttribute(o,r),e.distanceSqToSegment(no,io,Jo,_h)>n)return;Jo.applyMatrix4(s.matrixWorld);const c=t.ray.origin.distanceTo(Jo);if(!(c<t.near||c>t.far))return{distance:c,point:_h.clone().applyMatrix4(s.matrixWorld),index:i,face:null,faceIndex:null,barycoord:null,object:s}}class cf extends li{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new kt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const vh=new Zt,sc=new ni,Ar=new Di,Rr=new L;class Hv extends pe{constructor(t=new Re,e=new cf){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ar.copy(n.boundingSphere),Ar.applyMatrix4(i),Ar.radius+=r,t.ray.intersectsSphere(Ar)===!1)return;vh.copy(i).invert(),sc.copy(t.ray).applyMatrix4(vh);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){const f=Math.max(0,o.start),p=Math.min(l.count,o.start+o.count);for(let m=f,_=p;m<_;m++){const g=l.getX(m);Rr.fromBufferAttribute(u,g),xh(Rr,g,c,i,t,e,this)}}else{const f=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let m=f,_=p;m<_;m++)Rr.fromBufferAttribute(u,m),xh(Rr,m,c,i,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){const a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function xh(s,t,e,n,i,r,o){const a=sc.distanceSqToPoint(s);if(a<e){const c=new L;sc.closestPointToPoint(s,c),c.applyMatrix4(n);const l=i.ray.origin.distanceTo(c);if(l<i.near||l>i.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}class Pc extends Fe{constructor(t,e,n,i,r,o,a,c,l){super(t,e,n,i,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class un extends Re{constructor(t=1,e=1,n=1,i=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;i=Math.floor(i),r=Math.floor(r);const h=[],u=[],f=[],p=[];let m=0;const _=[],g=n/2;let d=0;M(),o===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new ve(u,3)),this.setAttribute("normal",new ve(f,3)),this.setAttribute("uv",new ve(p,2));function M(){const x=new L,A=new L;let E=0;const w=(e-t)/n;for(let R=0;R<=r;R++){const b=[],y=R/r,P=y*(e-t)+t;for(let N=0;N<=i;N++){const O=N/i,B=O*c+a,q=Math.sin(B),W=Math.cos(B);A.x=P*q,A.y=-y*n+g,A.z=P*W,u.push(A.x,A.y,A.z),x.set(q,w,W).normalize(),f.push(x.x,x.y,x.z),p.push(O,1-y),b.push(m++)}_.push(b)}for(let R=0;R<i;R++)for(let b=0;b<r;b++){const y=_[b][R],P=_[b+1][R],N=_[b+1][R+1],O=_[b][R+1];(t>0||b!==0)&&(h.push(y,P,O),E+=3),(e>0||b!==r-1)&&(h.push(P,N,O),E+=3)}l.addGroup(d,E,0),d+=E}function v(x){const A=m,E=new Ft,w=new L;let R=0;const b=x===!0?t:e,y=x===!0?1:-1;for(let N=1;N<=i;N++)u.push(0,g*y,0),f.push(0,y,0),p.push(.5,.5),m++;const P=m;for(let N=0;N<=i;N++){const B=N/i*c+a,q=Math.cos(B),W=Math.sin(B);w.x=b*W,w.y=g*y,w.z=b*q,u.push(w.x,w.y,w.z),f.push(0,y,0),E.x=q*.5+.5,E.y=W*.5*y+.5,p.push(E.x,E.y),m++}for(let N=0;N<i;N++){const O=A+N,B=P+N;x===!0?h.push(B,B+1,O):h.push(B+1,B,O),R+=3}l.addGroup(d,R,x===!0?1:2),d+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new un(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class so extends un{constructor(t=1,e=1,n=32,i=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,i,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new so(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Lc extends Re{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const r=[],o=[];a(i),l(n),h(),this.setAttribute("position",new ve(r,3)),this.setAttribute("normal",new ve(r.slice(),3)),this.setAttribute("uv",new ve(o,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function a(M){const v=new L,x=new L,A=new L;for(let E=0;E<e.length;E+=3)p(e[E+0],v),p(e[E+1],x),p(e[E+2],A),c(v,x,A,M)}function c(M,v,x,A){const E=A+1,w=[];for(let R=0;R<=E;R++){w[R]=[];const b=M.clone().lerp(x,R/E),y=v.clone().lerp(x,R/E),P=E-R;for(let N=0;N<=P;N++)N===0&&R===E?w[R][N]=b:w[R][N]=b.clone().lerp(y,N/P)}for(let R=0;R<E;R++)for(let b=0;b<2*(E-R)-1;b++){const y=Math.floor(b/2);b%2===0?(f(w[R][y+1]),f(w[R+1][y]),f(w[R][y])):(f(w[R][y+1]),f(w[R+1][y+1]),f(w[R+1][y]))}}function l(M){const v=new L;for(let x=0;x<r.length;x+=3)v.x=r[x+0],v.y=r[x+1],v.z=r[x+2],v.normalize().multiplyScalar(M),r[x+0]=v.x,r[x+1]=v.y,r[x+2]=v.z}function h(){const M=new L;for(let v=0;v<r.length;v+=3){M.x=r[v+0],M.y=r[v+1],M.z=r[v+2];const x=g(M)/2/Math.PI+.5,A=d(M)/Math.PI+.5;o.push(x,1-A)}m(),u()}function u(){for(let M=0;M<o.length;M+=6){const v=o[M+0],x=o[M+2],A=o[M+4],E=Math.max(v,x,A),w=Math.min(v,x,A);E>.9&&w<.1&&(v<.2&&(o[M+0]+=1),x<.2&&(o[M+2]+=1),A<.2&&(o[M+4]+=1))}}function f(M){r.push(M.x,M.y,M.z)}function p(M,v){const x=M*3;v.x=t[x+0],v.y=t[x+1],v.z=t[x+2]}function m(){const M=new L,v=new L,x=new L,A=new L,E=new Ft,w=new Ft,R=new Ft;for(let b=0,y=0;b<r.length;b+=9,y+=6){M.set(r[b+0],r[b+1],r[b+2]),v.set(r[b+3],r[b+4],r[b+5]),x.set(r[b+6],r[b+7],r[b+8]),E.set(o[y+0],o[y+1]),w.set(o[y+2],o[y+3]),R.set(o[y+4],o[y+5]),A.copy(M).add(v).add(x).divideScalar(3);const P=g(A);_(E,y+0,M,P),_(w,y+2,v,P),_(R,y+4,x,P)}}function _(M,v,x,A){A<0&&M.x===1&&(o[v]=M.x-1),x.x===0&&x.z===0&&(o[v]=A/2/Math.PI+.5)}function g(M){return Math.atan2(M.z,-M.x)}function d(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Lc(t.vertices,t.indices,t.radius,t.details)}}class Ys extends Lc{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Ys(t.radius,t.detail)}}class Ic extends Re{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const c=Math.min(o+a,Math.PI);let l=0;const h=[],u=new L,f=new L,p=[],m=[],_=[],g=[];for(let d=0;d<=n;d++){const M=[],v=d/n;let x=0;d===0&&o===0?x=.5/e:d===n&&c===Math.PI&&(x=-.5/e);for(let A=0;A<=e;A++){const E=A/e;u.x=-t*Math.cos(i+E*r)*Math.sin(o+v*a),u.y=t*Math.cos(o+v*a),u.z=t*Math.sin(i+E*r)*Math.sin(o+v*a),m.push(u.x,u.y,u.z),f.copy(u).normalize(),_.push(f.x,f.y,f.z),g.push(E+x,1-v),M.push(l++)}h.push(M)}for(let d=0;d<n;d++)for(let M=0;M<e;M++){const v=h[d][M+1],x=h[d][M],A=h[d+1][M],E=h[d+1][M+1];(d!==0||o>0)&&p.push(v,x,E),(d!==n-1||c<Math.PI)&&p.push(x,A,E)}this.setIndex(p),this.setAttribute("position",new ve(m,3)),this.setAttribute("normal",new ve(_,3)),this.setAttribute("uv",new ve(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ic(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Dc extends Re{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);const o=[],a=[],c=[],l=[],h=new L,u=new L,f=new L;for(let p=0;p<=n;p++)for(let m=0;m<=i;m++){const _=m/i*r,g=p/n*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(_),u.y=(t+e*Math.cos(g))*Math.sin(_),u.z=e*Math.sin(g),a.push(u.x,u.y,u.z),h.x=t*Math.cos(_),h.y=t*Math.sin(_),f.subVectors(u,h).normalize(),c.push(f.x,f.y,f.z),l.push(m/i),l.push(p/n)}for(let p=1;p<=n;p++)for(let m=1;m<=i;m++){const _=(i+1)*p+m-1,g=(i+1)*(p-1)+m-1,d=(i+1)*(p-1)+m,M=(i+1)*p+m;o.push(_,g,M),o.push(g,d,M)}this.setIndex(o),this.setAttribute("position",new ve(a,3)),this.setAttribute("normal",new ve(c,3)),this.setAttribute("uv",new ve(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Dc(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Mn extends li{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new kt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new kt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Bu,this.normalScale=new Ft(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fn,this.combine=vc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class uo extends pe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new kt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Gv extends uo{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(pe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new kt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Zo=new Zt,yh=new L,Mh=new L;class Uc{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ft(512,512),this.map=null,this.mapPass=null,this.matrix=new Zt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Cc,this._frameExtents=new Ft(1,1),this._viewportCount=1,this._viewports=[new oe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;yh.setFromMatrixPosition(t.matrixWorld),e.position.copy(yh),Mh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Mh),e.updateMatrixWorld(),Zo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Zo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Zo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Wv extends Uc{constructor(){super(new je(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(t){const e=this.camera,n=ds*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height,r=t.distance||e.far;(n!==e.fov||i!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=i,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}}class Xv extends uo{constructor(t,e,n=0,i=Math.PI/3,r=0,o=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(pe.DEFAULT_UP),this.updateMatrix(),this.target=new pe,this.distance=n,this.angle=i,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Wv}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const Sh=new Zt,Ns=new L,Qo=new L;class $v extends Uc{constructor(){super(new je(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Ft(4,2),this._viewportCount=6,this._viewports=[new oe(2,1,1,1),new oe(0,1,1,1),new oe(3,1,1,1),new oe(1,1,1,1),new oe(3,0,1,1),new oe(1,0,1,1)],this._cubeDirections=[new L(1,0,0),new L(-1,0,0),new L(0,0,1),new L(0,0,-1),new L(0,1,0),new L(0,-1,0)],this._cubeUps=[new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,0,1),new L(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,i=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Ns.setFromMatrixPosition(t.matrixWorld),n.position.copy(Ns),Qo.copy(n.position),Qo.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Qo),n.updateMatrixWorld(),i.makeTranslation(-Ns.x,-Ns.y,-Ns.z),Sh.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Sh)}}class qv extends uo{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new $v}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class Yv extends Uc{constructor(){super(new Qu(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class jv extends uo{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(pe.DEFAULT_UP),this.updateMatrix(),this.target=new pe,this.shadow=new Yv}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:gc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=gc);function ta(s,t=!1){const e=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},o={},a=s[0].morphTargetsRelative,c=new Re;let l=0;for(let h=0;h<s.length;++h){const u=s[h];let f=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(u.attributes[p]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const p in u.morphAttributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[p]===void 0&&(o[p]=[]),o[p].push(u.morphAttributes[p])}if(t){let p;if(e)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,p,h),l+=p}}if(e){let h=0;const u=[];for(let f=0;f<s.length;++f){const p=s[f].index;for(let m=0;m<p.count;++m)u.push(p.getX(m)+h);h+=s[f].attributes.position.count}c.setIndex(u)}for(const h in r){const u=bh(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,u)}for(const h in o){const u=o[h][0].length;if(u===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let f=0;f<u;++f){const p=[];for(let _=0;_<o[h].length;++_)p.push(o[h][_][f]);const m=bh(p);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(m)}}return c}function bh(s){let t,e,n,i=-1,r=0;for(let l=0;l<s.length;++l){const h=s[l];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=h.gpuType),i!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}const o=new t(r),a=new Ke(o,e,n);let c=0;for(let l=0;l<s.length;++l){const h=s[l];if(h.isInterleavedBufferAttribute){const u=c/e;for(let f=0,p=h.count;f<p;f++)for(let m=0;m<e;m++){const _=h.getComponent(f,m);a.setComponent(f+u,m,_)}}else o.set(h.array,c);c+=h.count*e}return i!==void 0&&(a.gpuType=i),a}const ea=new Map;function Xt(s,t={}){const e=s+JSON.stringify(t);return ea.has(e)||ea.set(e,new Mn({color:s,...t})),ea.get(e)}const bt=(s,t,e,n,i=0,r=0,o=0)=>{const a=new It(new Ae(s,t,e),n);return a.position.set(i,r,o),a.castShadow=!0,a.receiveShadow=!0,a};function Kv(s){const t=new Ce,e=Xt("#2b2b2b"),n=se[s],i=Xt(n.color);switch(n.id){case"pistol":t.add(bt(.07,.1,.24,e,0,.02,.08),bt(.06,.14,.07,i,0,-.07,0));break;case"smg":t.add(bt(.08,.12,.42,e,0,.02,.14),bt(.06,.2,.06,i,0,-.12,.08),bt(.06,.1,.06,i,0,-.06,-.02));break;case"rifle":t.add(bt(.08,.12,.8,i,0,.02,.26),bt(.05,.05,.3,e,0,.04,.78),bt(.06,.22,.08,e,0,-.12,.2),bt(.07,.14,.2,i,0,-.02,-.18));break;case"shotgun":t.add(bt(.09,.1,.9,i,0,.02,.3),bt(.06,.06,.5,e,0,.1,.55),bt(.08,.16,.22,i,0,-.06,-.16));break;case"sniper":t.add(bt(.08,.11,1.1,i,0,.02,.36),bt(.04,.04,.4,e,0,.03,1.05),bt(.07,.07,.3,e,0,.13,.3),bt(.08,.16,.25,i,0,-.04,-.2));break;case"fists":case"laser":break;case"rocket":{const r=new It(new un(.1,.1,1.2,8),i);r.rotation.x=Math.PI/2,r.position.set(0,.06,.3),r.castShadow=!0,t.add(r,bt(.06,.18,.08,e,0,-.1,.1));break}}return t.userData.muzzle=new L(0,.04,{pistol:.22,smg:.38,rifle:.95,shotgun:.8,sniper:1.25,rocket:.9}[n.id]),t}function Nc(s){const t=new Ce;t.rotation.order="YXZ";const e=Xt(s),n=Xt("#f1c27d"),i=Xt("#2f3640"),r=Xt("#1e1e1e"),o=Xt("#3b2a1a"),a=new Ce;a.position.y=.92,t.add(a);const c=bt(.56,.62,.3,e,0,.33,0);a.add(c);const l=new Ce;l.position.y=.82,a.add(l),l.add(bt(.32,.34,.32,n,0,.12,0),bt(.34,.1,.34,o,0,.32,-.01),bt(.34,.2,.08,o,0,.2,-.14)),l.add(bt(.05,.05,.02,Xt("#111"),-.07,.15,.165),bt(.05,.05,.02,Xt("#111"),.07,.15,.165));const h=(w,R,b,y,P,N)=>{const O=new Ce;return O.position.set(w,R,0),O.add(bt(y,b*.55,y,P,0,-b*.27,0)),O.add(bt(y*.95,b*.5,y*.95,N,0,-b*.75,0)),O},u=h(-.36,.6,.66,.15,e,n),f=h(.36,.6,.66,.15,e,n),p=h(-.14,0,.92,.2,i,i),m=h(.14,0,.92,.2,i,i);p.add(bt(.21,.1,.3,r,0,-.88,.05)),m.add(bt(.21,.1,.3,r,0,-.88,.05)),a.add(u,f,p,m);const _=new Ce;_.position.set(0,-.62,.05),f.add(_);const g=se.map((w,R)=>{const b=Kv(R);return b.visible=!1,_.add(b),b}),d=new Ce;d.position.set(0,.62,-.17),a.add(d);const M=bt(.62,1.15,.04,Xt("#d62828"),0,-.56,0);d.add(M);const v=new Ce;v.position.set(0,.42,.16),a.add(v);const x=bt(.22,.18,.02,Xt("#ffd60a"),0,0,0);x.rotation.z=Math.PI/4,v.add(x),v.add(bt(.1,.1,.03,Xt("#d62828"),0,0,.005)),d.visible=v.visible=!1;let A=-1;const E={root:t,hips:a,torso:c,head:l,armL:u,armR:f,legL:p,legR:m,hand:_,weapons:g,phase:0,punchT:0,punchArm:1,superOn:!1,setSuper(w){E.superOn=!!w,d.visible=v.visible=!!w},punch(){E.punchT=.22,E.punchArm=-E.punchArm},eyesWorld(w){return l.updateMatrixWorld(!0),l.localToWorld(w.set(0,.15,.2))},setWeapon(w){w!==A&&(A>=0&&(g[A].visible=!1),A=w,w>=0&&g[w]&&(g[w].visible=!0))},muzzleWorld(w){return A<0?w.copy(t.position).setY(t.position.y+1.4):g[A].localToWorld(w.copy(g[A].userData.muzzle))},animate(w,R,b,y,P){if(t.rotation.x=0,t.rotation.z=0,a.position.y=.92,l.rotation.x=0,d.rotation.x=.15+Math.sin(performance.now()/120)*.06+(w===2?.5:0),w===5||w===6){E.phase+=R*3,w===5?(t.rotation.x=Math.PI/2*.85,a.position.y=.95,f.rotation.set(-Math.PI,0,-.1),u.rotation.set(-.2,0,.15),p.rotation.x=.05,m.rotation.x=-.05,l.rotation.x=-1.1,d.rotation.x=1.25+Math.sin(performance.now()/70)*.12):(a.position.y=.95+Math.sin(E.phase)*.06,f.rotation.set(-.25,0,-.25),u.rotation.set(-.25,0,.25),p.rotation.x=.15,m.rotation.x=-.1,d.rotation.x=.35+Math.sin(performance.now()/150)*.1);return}if(w===4){t.rotation.x=-Math.PI/2*.96,a.position.y=.25,u.rotation.set(-2.8,0,.3),f.rotation.set(-2.8,0,-.3),p.rotation.set(0,0,0),m.rotation.set(0,0,0);return}const N=w===1||w===2;E.phase+=R*(N?w===2?11:7.5:0);const O=N?Math.sin(E.phase)*(w===2?.9:.55):0;if(w===3?(p.rotation.x=-.6,m.rotation.x=.3):(p.rotation.x=O,m.rotation.x=-O),a.position.y=.92+(N?Math.abs(Math.cos(E.phase))*.06:0),y){const B=Math.max(-1.2,Math.min(1.2,P||0));f.rotation.set(-Math.PI/2-B,0,0),u.rotation.set(-Math.PI/2-B+.1,0,.55),l.rotation.x=-B*.5}else A>=0?f.rotation.set(-.5-O*.15,0,.05):f.rotation.set(-O*.8,0,0),u.rotation.set(O*.8,0,0),l.rotation.x=0;if(w===3&&(u.rotation.z=.6),E.punchT>0){E.punchT-=R;const B=Math.sin(Math.min(1,1-E.punchT/.22)*Math.PI),q=E.punchArm>0?f:u,W=E.punchArm>0?u:f;q.rotation.set(-.6-B*1.05,0,E.punchArm>0?-.15*B:.15*B),W.rotation.set(-1.4,0,E.punchArm>0?.6:-.6)}else A===0&&y&&(f.rotation.set(-1.4,0,-.6),u.rotation.set(-1.4,0,.6))},setSitting(){p.rotation.x=-1.4,m.rotation.x=-1.4,a.position.y=.55,u.rotation.set(-1.1,0,.2),f.rotation.set(-1.1,0,-.2)}};return t.traverse(w=>{w.isMesh&&(w.castShadow=!0)}),E}const lf=new un(.38,.38,.28,10);lf.rotateZ(Math.PI/2);const rc=new un(.36,.36,.14,12);rc.rotateZ(Math.PI/2);function Ks(s,t){const e=nn[s],n=new Ce,i=new Ce;n.add(i);const r=new Mn({color:t}),o=Xt("#1b2838"),a=Xt("#1a1a1a"),c=Xt("#c0c6cc"),l=Xt("#151515"),h=e.len,u=e.wid,f=e.hei,p=[],m={front:[],rear:[]},_=(d,M,v=lf)=>{const x=new It(v,l);x.position.set(d,.38,M),x.castShadow=!0;const A=bt(.3,.2,.2,c);return A.castShadow=!1,x.add(A),n.add(x),p.push(x),x},g=(d,M,v)=>{const x=Xt("#fffbe0",{emissive:"#fff6c0",emissiveIntensity:.8}),A=Xt("#ff2a2a",{emissive:"#aa0000",emissiveIntensity:.6});for(const E of[-1,1]){const w=bt(.3,.14,.05,x,E*v,M,d);i.add(w),m.front.push(w);const R=bt(.3,.12,.05,A,E*v,M,-d);i.add(R),m.rear.push(R)}};if(e.bike){i.add(bt(.3,.35,1.3,r,0,.7,.05),bt(.34,.15,.6,a,0,.92,-.3),bt(.22,.4,.3,r,0,.98,.55)),i.add(bt(.7,.05,.05,c,0,1.15,.65),bt(.08,.6,.08,c,0,.75,.78)),_(0,.8,rc),_(0,-.75,rc);const d=Xt("#fffbe0",{emissive:"#fff6c0",emissiveIntensity:.8}),M=bt(.16,.12,.05,d,0,.95,.72);i.add(M),m.front.push(M)}else{const d=e.id,M=.38,v=d==="van"?f-.5:d==="suv"?f*.5:f*.48,x=M+v/2+.05;i.add(bt(u,v,h,r,0,x,0));let A=h*.5,E=-h*.06,w=f-v-.1,R=u*.9;if((d==="sport"||d==="super")&&(A=h*.38,E=-h*.08),d==="muscle"&&(A=h*.36,E=-h*.12),d==="suv"&&(A=h*.7,E=-h*.1),d==="compact"&&(A=h*.6,E=-h*.08),d==="van")i.add(bt(u*.96,.7,.08,o,0,x+.3,h/2+.01)),i.add(bt(u+.02,.5,h*.18,o,0,x+.3,h*.33));else{const P=bt(R,w,A,r,0,x+v/2+w/2,E);i.add(P),i.add(bt(R*.96,w*.75,.06,o,0,x+v/2+w/2,E+A/2+.01)),i.add(bt(R*.96,w*.7,.06,o,0,x+v/2+w/2,E-A/2-.01)),i.add(bt(R+.02,w*.65,A*.8,o,0,x+v/2+w/2+.02,E))}if(i.add(bt(u+.04,.18,.12,a,0,M+.15,h/2)),i.add(bt(u+.04,.18,.12,a,0,M+.15,-h/2)),d==="super"&&i.add(bt(u*.9,.06,.4,a,0,x+v/2+.3,-h/2+.25),bt(.08,.3,.1,a,-u*.35,x+v/2+.15,-h/2+.25),bt(.08,.3,.1,a,u*.35,x+v/2+.15,-h/2+.25)),d==="muscle"&&i.add(bt(.6,.18,.9,a,0,x+v/2+.08,h*.22),bt(.3,v+.01,h+.01,Xt("#ffffff"),0,x,0)),d==="suv"&&i.add(bt(u*.8,.08,A*.8,a,0,x+v/2+w+.08,E)),d==="police"){i.add(bt(u+.02,v*.6,h*.4,Xt("#f5f5f5"),0,x+.05,-h*.04));const P=new Mn({color:"#ff1a1a",emissive:"#ff0000",emissiveIntensity:0}),N=new Mn({color:"#1a4dff",emissive:"#0040ff",emissiveIntensity:0}),O=x+v/2+w+.08;i.add(bt(u*.7,.1,.3,a,0,O-.02,E));const B=bt(u*.3,.14,.26,P,-u*.18,O+.08,E),q=bt(u*.3,.14,.26,N,u*.18,O+.08,E);i.add(B,q),n.userData.siren={red:P,blue:N}}g(h/2+.01,x+.05,u*.33);const b=u/2-.12,y=h/2-(d==="van"?.85:.8);_(-b,y),_(b,y),_(-b,-y),_(b,-y)}return n.traverse(d=>{d.isMesh&&(d.castShadow=!0)}),n.userData.wheels=p,n.userData.body=i,n.userData.paint=r,n.userData.lights=m,n.userData.type=s,n}function fo(s,t,e,n,i,r){const o=s.userData.wheels,a=e*t/.38;o.forEach((l,h)=>{l.rotation.x+=a,h<(s.userData.type===7?1:2)&&(l.rotation.y=n*.5)});const c=s.userData.siren;if(c){const l=i?Math.floor(r*6)%2:-1;c.red.emissiveIntensity=l===0?2.5:0,c.blue.emissiveIntensity=l===1?2.5:0}}function Jv(s,t){s.userData.paint.color.set(t)}function hf(s){const t=Xt("#2a2522");s.traverse(e=>{e.isMesh&&(e.material=t)})}function Zv(){const s=t=>{const e=document.createElement("canvas");e.width=e.height=256;const n=e.getContext("2d");n.fillStyle=t?"#000000":"#ffffff",n.fillRect(0,0,256,256);let i=7;const r=()=>(i=i*16807%2147483647)/2147483647;for(let a=0;a<4;a++)for(let c=0;c<4;c++){const l=a*64,h=c*64;if(t){const u=r()<.45;n.fillStyle=u?["#ffd98a","#ffe9b3","#fff1c9","#bfe3ff"][r()*4|0]:"#000",n.fillRect(l+14,h+12,36,34)}else r(),n.fillStyle="#5b6b7d",n.fillRect(l+14,h+12,36,34),n.fillStyle="#8fa6bd",n.fillRect(l+14,h+12,36,10),n.fillStyle="#e5e5e5",n.fillRect(l+10,h+48,44,4)}const o=new Pc(e);return o.wrapS=o.wrapT=Zr,o.colorSpace=Oe,o.anisotropy=4,o};return{map:s(!1),emissive:s(!0)}}function uf(s,t="#1d3557",e="#ffffff",n=512,i=128){const r=document.createElement("canvas");r.width=n,r.height=i;const o=r.getContext("2d");o.fillStyle=t,o.fillRect(0,0,n,i),o.fillStyle=e,o.font=`bold ${Math.floor(i*.55)}px Segoe UI, sans-serif`,o.textAlign="center",o.textBaseline="middle",o.fillText(s,n/2,i/2+4,n-20);const a=new Pc(r);return a.colorSpace=Oe,a}const Pr=new kt;function qe(s,t,e,n,i,r,o,a=!1){const c=new Ae(s,t,e);c.translate(n,i,r);const l=c.attributes.uv;for(let f=0;f<6;f++){let p=0,m=0;a&&(f===0||f===1?(p=Math.max(1,Math.round(e/5))/4,m=Math.max(1,Math.round(t/4))/4):(f===4||f===5)&&(p=Math.max(1,Math.round(s/5))/4,m=Math.max(1,Math.round(t/4))/4));for(let _=0;_<4;_++){const g=f*4+_;p?l.setXY(g,l.getX(g)*p,l.getY(g)*m):l.setXY(g,.02,.02)}}Pr.set(o);const h=c.attributes.position.count,u=new Float32Array(h*3);for(let f=0;f<h;f++)u[f*3]=Pr.r,u[f*3+1]=Pr.g,u[f*3+2]=Pr.b;return c.setAttribute("color",new Ke(u,3)),c}function Qv(s,t,e="high"){const n=new Ce;s.add(n),s.background=new kt("#9fd3f0"),s.fog=new Rc("#bfe0f2",180,560);const i=new Gv("#dff2ff","#7a8a6a",1.25);s.add(i);const r=new jv("#fff3dd",2.2);r.position.set(80,140,50),r.castShadow=e!=="low";const o=e==="high"?2048:1024;r.shadow.mapSize.set(o,o);const a=r.shadow.camera;a.left=-90,a.right=90,a.top=90,a.bottom=-90,a.near=10,a.far=400,r.shadow.bias=-5e-4,s.add(r,r.target);const c=new It(new an(de*2+60,de*2+60),Xt("#86b86a"));c.rotation.x=-Math.PI/2,c.position.y=-.02,c.receiveShadow=!0,n.add(c);const l=new It(new an(3e3,3e3),Xt("#3c8dbc"));l.rotation.x=-Math.PI/2,l.position.y=-.6,n.add(l);const h=new It(new an(ge*2,ge*2),Xt("#4a4e55"));h.rotation.x=-Math.PI/2,h.position.y=0,h.receiveShadow=!0,n.add(h);const u=[];for(const I of t.blocks)u.push(qe(wi,ae,wi,(I.x0+I.x1)/2,ae/2,(I.z0+I.z1)/2,"#b9bcc2"));for(const I of t.props)I.kind==="grass"&&u.push(qe(I.x1-I.x0,.06,I.z1-I.z0,(I.x0+I.x1)/2,ae+.03,(I.z0+I.z1)/2,"#6fae55")),(I.kind==="asphalt"||I.kind==="parking")&&u.push(qe(I.x1-I.x0,.05,I.z1-I.z0,(I.x0+I.x1)/2,ae+.025,(I.z0+I.z1)/2,"#5a5e66")),I.kind==="plaza"&&u.push(qe(I.x1-I.x0,.05,I.z1-I.z0,(I.x0+I.x1)/2,ae+.025,(I.z0+I.z1)/2,"#d8cfc0"));for(const I of t.roads){for(let Z=-ge+4;Z<ge-4;Z+=8)t.roads.some(lt=>Math.abs(lt-Z)<hn/2+1)||(u.push(qe(.25,.02,3.2,I,.01,Z+1.6,"#f0f0f0")),u.push(qe(3.2,.02,.25,Z+1.6,.01,I,"#f0f0f0")));for(const Z of t.roads)for(const ot of[-1,1])for(let lt=-3;lt<=3;lt++)Math.abs(Z+ot*(hn/2+2.2))>ge-3||(u.push(qe(.9,.02,3,I+lt*1.8,.012,Z+ot*(hn/2+2.2),"#e8e8e8")),u.push(qe(3,.02,.9,Z+ot*(hn/2+2.2),.012,I+lt*1.8,"#e8e8e8")))}const f=new It(ta(u),new Mn({vertexColors:!0}));f.receiveShadow=!0,n.add(f);const p=Zv(),m=[],_=[];for(const I of t.obstacles){if(I.kind==="tree")continue;const Z=I.x1-I.x0,ot=I.z1-I.z0,lt=(I.x0+I.x1)/2,Pt=(I.z0+I.z1)/2;if(I.kind==="fountain"){_.push(qe(Z,I.h,ot,lt,I.h/2+ae,Pt,I.color)),_.push(qe(Z-1,.1,ot-1,lt,I.h+ae+.02,Pt,"#4fa3d1")),_.push(qe(.6,2.4,.6,lt,I.h+1.2,Pt,"#d0d6dc"));continue}const Ut=!["garage","store","jewelry"].includes(I.kind);if(m.push(qe(Z,I.h,ot,lt,I.h/2+ae,Pt,I.color,Ut)),m.push(qe(Z+.4,.5,ot+.4,lt,I.h+ae+.25,Pt,"#6d6875")),I.kind==="building"&&Z>10&&ot>10){const ie=Math.abs(Math.floor(lt*7+Pt*3))%3+1;for(let U=0;U<ie;U++){const Pe=lt+(U*37+Pt)%(Z*.5)-Z*.25,Ht=Pt+(U*53+lt)%(ot*.5)-ot*.25;m.push(qe(2.5,1.4,2,Pe,I.h+ae+1.2,Ht,"#9aa0a6"))}}}const g=new Mn({vertexColors:!0,map:p.map,emissiveMap:p.emissive,emissive:"#ffffff",emissiveIntensity:0}),d=new It(ta(m),g);if(d.castShadow=!0,d.receiveShadow=!0,n.add(d),_.length){const I=new It(ta(_),new Mn({vertexColors:!0}));I.castShadow=!0,I.receiveShadow=!0,n.add(I)}const M=(I,Z,ot,lt,Pt,Ut,ie,U,Pe=0)=>{const Ht=new It(new an(Pt,Ut),new en({map:uf(I,ie,U),side:cn}));Ht.position.set(Z,ot,lt),Ht.rotation.y=Pe,n.add(Ht)};for(const I of t.obstacles){const Z=(I.x0+I.x1)/2,ot=(I.z0+I.z1)/2;if(I.kind==="garage"){M("GARAGE — VÉHICULES",Z,I.h-1.5,I.z1+.05,24,3,"#ff9f1c","#1b1b1b");const lt=new It(new an(30,5.5),Xt("#3a3f47"));lt.position.set(Z,ae+2.8,I.z1+.04),n.add(lt)}if(I.kind==="hospital"){M("HÔPITAL",Z,I.h-3,I.z1+.05,18,4,"#ffffff","#d62828");const lt=Xt("#d62828"),Pt=new It(new Ae(6,1.6,.3),lt),Ut=new It(new Ae(1.6,6,.3),lt);Pt.position.set(Z,I.h+4,ot),Ut.position.copy(Pt.position),n.add(Pt,Ut)}if(I.kind==="bank"&&M("BANQUE CENTRALE",Z,I.h-4,I.z1+.05,28,4.5,"#2b2d42","#ffd166"),I.kind==="store"||I.kind==="jewelry"){const lt=t.heists.find(ie=>Math.abs(ie.x-Z)<1&&Math.abs(ie.z-I.z1)<8);M(lt?lt.name.toUpperCase():"MAGASIN",Z,I.h+ae-1.1,I.z1+1.6,(I.x1-I.x0)*.8,1.6,I.awning,"#ffffff");const Pt=new It(new Ae(I.x1-I.x0,.2,3),Xt(I.awning));Pt.position.set(Z,I.h+ae-2.1,I.z1+1.5),Pt.rotation.x=.18,Pt.castShadow=!0,n.add(Pt);const Ut=new It(new an((I.x1-I.x0)*.8,2.6),Xt("#5b8fb9"));Ut.position.set(Z,ae+1.6,I.z1+.03),n.add(Ut)}}for(const I of t.props)if(I.kind==="column"){const Z=new It(new un(.7,.8,16,8),Xt("#efe9dc"));Z.position.set(I.x,ae+8,I.z),Z.castShadow=!0,n.add(Z)}const v=new un(.25,.35,2.4,6);v.translate(0,1.2,0);const x=new Ys(1.8,0);x.translate(0,3.6,0);const A=new so(1.8,4.5,7);A.translate(0,4.2,0);const E=t.trees.filter(I=>I.kind==="round"),w=t.trees.filter(I=>I.kind==="pine"),R=new Ds(v,Xt("#6b4f2a"),t.trees.length),b=new Ds(x,Xt("#4f9a3c",{flatShading:!0}),E.length),y=new Ds(A,Xt("#2f7a46",{flatShading:!0}),w.length),P=new Zt,N=new _s,O=new L,B=new L;t.trees.forEach((I,Z)=>{const ot=Math.abs(I.x)<ge&&Math.abs(I.z)<ge?ae:0;P.compose(B.set(I.x,ot,I.z),N.setFromEuler(new fn(0,I.x*13%6,0)),O.setScalar(I.s)),R.setMatrixAt(Z,P)}),E.forEach((I,Z)=>{P.compose(B.set(I.x,Math.abs(I.x)<ge?ae:0,I.z),N.identity(),O.setScalar(I.s)),b.setMatrixAt(Z,P)}),w.forEach((I,Z)=>{P.compose(B.set(I.x,Math.abs(I.x)<ge?ae:0,I.z),N.identity(),O.setScalar(I.s)),y.setMatrixAt(Z,P)});for(const I of[R,b,y])I.castShadow=!0,I.receiveShadow=!0,n.add(I);const q=new un(.1,.14,6,6);q.translate(0,3,0);const W=new Ae(.5,.25,1.4);W.translate(0,6,.5);const Y=new Ds(q,Xt("#3d4650"),t.lamps.length),z=new Mn({color:"#f7f3d6",emissive:"#ffd27a",emissiveIntensity:.1}),Q=new Ds(W,z,t.lamps.length);t.lamps.forEach(([I,Z],ot)=>{const lt=((I-t.roads[0])%He+He)%He,Pt=((Z-t.roads[0])%He+He)%He,Ut=Math.atan2(lt<He/2?-1:1,Pt<He/2?-1:1);P.compose(B.set(I,ae,Z),N.setFromEuler(new fn(0,Ut,0)),O.setScalar(1)),Y.setMatrixAt(ot,P),Q.setMatrixAt(ot,P)}),Y.castShadow=!0,n.add(Y,Q);const tt=Xt("#8d8270");for(const[I,Z,ot,lt]of[[0,de+1,de*2+4,1],[0,-de-1,de*2+4,1],[de+1,0,1,de*2+4],[-de-1,0,1,de*2+4]]){const Pt=new It(new Ae(ot,1.6,lt),tt);Pt.position.set(I,.8,Z),n.add(Pt)}const rt=Xt("#6c9a5b",{flatShading:!0});for(let I=0;I<14;I++){const Z=I/14*Math.PI*2,ot=900+I%3*120,lt=new It(new so(160+I%4*40,120+I%5*40,6),rt);lt.position.set(Math.cos(Z)*ot,30,Math.sin(Z)*ot),n.add(lt)}const wt=new Hn({uniforms:{top:{value:new kt("#4a90d9")},bottom:{value:new kt("#bfe0f2")}},vertexShader:"varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",fragmentShader:"uniform vec3 top; uniform vec3 bottom; varying float h; void main(){ gl_FragColor = vec4(mix(bottom, top, smoothstep(-0.05, 0.45, h)), 1.0); }",side:We,depthWrite:!1,fog:!1}),$t=new It(new Ic(1300,24,12),wt);$t.renderOrder=-1,s.add($t);const X=[];for(let I=0;I<700;I++){const Z=Math.random()*Math.PI*2,ot=.08+Math.random()*1.4;X.push(Math.cos(Z)*Math.cos(ot)*1200,Math.sin(ot)*1200,Math.sin(Z)*Math.cos(ot)*1200)}const nt=new Re;nt.setAttribute("position",new ve(X,3));const gt=new Hv(nt,new cf({color:"#ffffff",size:2,sizeAttenuation:!1,transparent:!0,opacity:0,fog:!1,depthWrite:!1}));return s.add(gt),{group:n,sun:r,hemi:i,bMesh:d,bMat:g,lampMat:z,sky:$t,skyMat:wt,stars:gt}}const xi=s=>new kt(s),ts={dayTop:xi("#5a9fdc"),dayBot:xi("#bfe0f2"),duskTop:xi("#3d5a80"),duskBot:xi("#f4a261"),nightTop:xi("#040814"),nightBot:xi("#16213a")},Th=new kt,na=new kt;function tx(s,t,e,n){const i=(e-.25)*Math.PI*2,r=Math.sin(i)+.6,o=Sp.smoothstep(r,-.15,.45),a=Math.max(0,1-Math.abs(r-.1)/.35)*.9;Th.copy(ts.nightTop).lerp(ts.dayTop,o).lerp(ts.duskTop,a*.5),na.copy(ts.nightBot).lerp(ts.dayBot,o).lerp(ts.duskBot,a),s.skyMat.uniforms.top.value.copy(Th),s.skyMat.uniforms.bottom.value.copy(na),t.fog.color.copy(na),s.hemi.intensity=.28+.97*o;const c=s.sun;c.intensity=.35+1.85*o,c.color.set(o>.05?"#fff3dd":"#9fb4ff").lerp(xi("#ffa45c"),a*.7);const l=Math.cos(i),h=Math.max(.35,Math.abs(Math.sin(i)));c.position.set(n.x+l*120,160*h,n.z+60),c.target.position.set(n.x,0,n.z);const u=1-o;return s.bMat.emissiveIntensity=u*.9,s.lampMat.emissiveIntensity=.1+u*1.6,s.stars.material.opacity=Math.max(0,u-.3)*1.3,s.sky.position.copy(n),s.stars.position.copy(n),u}function ex(s){const t=new Ce,e=new It(new Dc(3,.18,6,32),new en({color:"#ffd166"}));e.rotation.x=Math.PI/2,e.position.y=.35,t.add(e);const n=new It(new un(3,3,6,24,1,!0),new en({color:"#ffd166",transparent:!0,opacity:.18,side:cn,depthWrite:!1}));n.position.y=3.2,t.add(n);const i=new It(new an(2.4,2.4),new en({map:uf("$","#00000000","#ffd166",128,128),transparent:!0,side:cn,depthWrite:!1}));return i.position.y=4.5,t.add(i),t.position.set(s.x,ae,s.z),t.userData={ring:e,beam:n,icon:i},t}function nx(s){const t=new Ce;if(s==="health"){const e=Xt("#ff3b3b",{emissive:"#661010"});t.add(new It(new Ae(.8,.25,.25),e),new It(new Ae(.25,.8,.25),e))}else if(s==="armor"){const e=Xt("#3d7dff",{emissive:"#10306a"}),n=new It(new Ae(.7,.8,.25),e);t.add(n)}else{const e=Xt("#4cd964",{emissive:"#1d5a26"});for(let n=0;n<3;n++){const i=new It(new Ae(.8,.12,.4),e);i.position.y=n*.14-.14,i.rotation.y=n*.3,t.add(i)}}return t.children.forEach(e=>{e.castShadow=!0}),t}class ix{constructor(t,e,n,i,r,o,a={speed:1,hp:1}){this.type=e;const c=nn[e];this.def={...c,maxSpeed:c.maxSpeed*a.speed,accel:c.accel*a.speed,hp:Math.round(c.hp*a.hp)},this.color=n,this.model=Ks(e,n),t.add(this.model),this.scene=t,this.pos=new L(i,0,r),this.vel=new Ft(0,0),this.yaw=o,this.yawRate=0,this.steer=0,this.speed=0,this.hp=this.def.hp,this.dead=!1,this.deadT=0,this.horn=!1,this.siren=!1,this.occupied=!1,this.rpm=0,this.lean=0,this.smokeT=0,this.lastImpact=0,this.slip=0,this.roll=0,this.pitch=0,this.prevFwd=0,this.sync()}get radius(){return this.def.wid/2+.1}circles(){const t=this.def.len/2-this.def.wid/2,e=Math.sin(this.yaw),n=Math.cos(this.yaw);return this.def.bike?[{x:this.pos.x+e*.5,z:this.pos.z+n*.5,r:.55},{x:this.pos.x-e*.5,z:this.pos.z-n*.5,r:.55}]:[{x:this.pos.x+e*t,z:this.pos.z+n*t,r:this.radius},{x:this.pos.x-e*t,z:this.pos.z-n*t,r:this.radius}]}update(t,e,n,i,r){const o=this.def;this.dead&&(this.vel.multiplyScalar(Math.exp(-2*t)),e={throttle:0,brake:0,steer:0,handbrake:1});const a=Math.sin(this.yaw),c=Math.cos(this.yaw),l=Math.cos(this.yaw),h=-Math.sin(this.yaw);let u=this.vel.x*a+this.vel.y*c,f=this.vel.x*l+this.vel.y*h;const p=e.throttle,m=e.brake;p>0&&(u<-.5?u+=o.brake*t:u+=o.accel*p*t*Math.max(.05,1-Math.pow(Math.max(0,u)/o.maxSpeed,2))),m>0&&(u>.5?u-=o.brake*t:u-=o.accel*.6*t*Math.max(0,1+u/(o.maxSpeed*.3))),!p&&!m&&(u-=Math.sign(u)*Math.min(Math.abs(u),(2+Math.abs(u)*.08)*t)),e.handbrake&&(u-=Math.sign(u)*Math.min(Math.abs(u),9*t)),u=Math.max(-o.maxSpeed*.35,Math.min(o.maxSpeed*1.05,u));const _=e.handbrake?o.grip*(o.bike?.6:.18):o.grip;f*=Math.exp(-_*t);const g=1/(1+Math.abs(u)/(o.bike?11:22)),d=e.steer*o.steer*g;this.steer+=(d-this.steer)*Math.min(1,t*(o.bike?4.5:8));const M=o.bike?2.6:o.len*.62;let v=u*Math.tan(this.steer)/M;e.handbrake&&Math.abs(u)>4&&!o.bike&&(v*=1.45),o.bike&&(v=Math.max(-2.1,Math.min(2.1,v))),this.yawRate=v,this.yaw+=v*t;const x=Math.sin(this.yaw),A=Math.cos(this.yaw),E=Math.cos(this.yaw),w=-Math.sin(this.yaw);this.vel.set(x*u+E*f,A*u+w*f),this.pos.x+=this.vel.x*t,this.pos.z+=this.vel.y*t,this.speed=u,this.slip=Math.abs(f)+(e.handbrake&&Math.abs(u)>6?3:0);const R=t>0?(u-this.prevFwd)/t:0;this.prevFwd=u;const b=Math.max(-.1,Math.min(.1,-v*u*.004)),y=Math.max(-.05,Math.min(.05,-R*.003));this.roll+=(b-this.roll)*Math.min(1,t*6),this.pitch+=(y-this.pitch)*Math.min(1,t*6);const P=this.circles();let N=0,O=0,B=null;for(const W of P){const Y={x:W.x,z:W.z},z=Jn(n,Y,W.r);z&&(N+=Y.x-W.x,O+=Y.z-W.z,B=z)}for(const W of i)for(const Y of P){const z=Y.x-W.x,Q=Y.z-W.z,tt=Math.hypot(z,Q),rt=Y.r+W.r;tt<rt&&tt>.001&&(N+=z/tt*(rt-tt),O+=Q/tt*(rt-tt),B={nx:z/tt,nz:Q/tt,other:W})}if(B){this.pos.x+=N,this.pos.z+=O;const W=Math.hypot(N,O)||1,Y=N/W,z=O/W,Q=this.vel.x*Y+this.vel.y*z;if(Q<0){const tt=B.other&&B.other.soft,rt=tt?.25:1.35;this.vel.x-=Y*Q*rt,this.vel.y-=z*Q*rt,this.vel.multiplyScalar(tt?.92:.82);const wt=-Q;r&&wt>3&&r(wt,B.other||null),!tt&&wt>7&&this.damage((wt-7)*14)}}const q=Br(n,this.pos.x,this.pos.z);this.pos.y+=(q-this.pos.y)*Math.min(1,t*12),this.rpm=Math.min(1,Math.abs(u)/o.maxSpeed)*.85+(p?.15:0),this.sync(t)}damage(t){this.dead||(this.hp-=t,this.hp<=0&&(this.hp=0,this.dead=!0,hf(this.model),this.onDestroyed&&this.onDestroyed()))}sync(t=0){if(this.model.position.copy(this.pos),this.model.rotation.y=this.yaw,this.def.bike){const e=Math.max(-.75,Math.min(.75,-Math.atan(this.speed*this.yawRate/9.81)));this.lean+=(e-this.lean)*Math.min(1,t*6),this.model.rotation.z=this.lean}else this.model.userData.body&&(this.model.userData.body.rotation.z=this.roll,this.model.userData.body.rotation.x=this.pitch);fo(this.model,t,this.speed,this.steer,this.siren,performance.now()/1e3)}dispose(){this.scene.remove(this.model)}}function Eh(s,t){const e=document.createElement("canvas");e.width=256,e.height=64;const n=e.getContext("2d");n.font="bold 30px Segoe UI, sans-serif",n.textAlign="center",n.textBaseline="middle",n.fillStyle="#000a";const i=Math.min(250,n.measureText(s).width+24);n.fillRect(128-i/2,10,i,44),n.fillStyle=t,n.fillRect(128-i/2,50,i,4),n.fillStyle="#fff",n.fillText(s,128,33);const r=new Pc(e);r.colorSpace=Oe;const o=new kv(new of({map:r,depthTest:!1,transparent:!0}));return o.scale.set(2.4,.6,1),o.renderOrder=10,o}function po(s,t){if(!s.length)return null;if(t<=s[0].T)return[s[0],s[0],0];for(let e=s.length-1;e>=0;e--)if(s[e].T<=t){const n=s[e+1];return n?[s[e],n,(t-s[e].T)/Math.max(1,n.T-s[e].T)]:[s[e],s[e],0]}return[s[0],s[0],0]}const sx=new L(0,.32,-.25);function ff(s,t){t.updateMatrixWorld(!0),t.localToWorld(s.root.position.copy(sx)),s.root.quaternion.copy(t.quaternion),s.setSitting()}class rx{constructor(t,e,n,i,r){this.scene=t,this.id=e,this.name=n,this.color=i,this.audio=r,this.ch=Nc(i),t.add(this.ch.root),this.tag=Eh(n,i),t.add(this.tag),this.buf=[],this.pos=new L,this.yaw=0,this.pitch=0,this.mode=0,this.anim=0,this.weapon=0,this.alive=!0,this.pass=0,this.car=null,this.engine=null,this.hornS=null,this.sirenS=null,this.lastSeen=performance.now()}setInfo(t,e){t===this.name&&e===this.color||(this.name=t,this.color=e,this.scene.remove(this.tag),this.tag=Eh(t,e),this.scene.add(this.tag))}push(t,e,n,i,r){this.buf.push({T:t,st:e,car:n,alive:i,pass:r}),this.buf.length>30&&this.buf.shift(),this.lastSeen=performance.now()}update(t,e,n){const i=po(this.buf,t);if(!i)return;const[r,o,a]=i,c=r.st,l=o.st;this.pos.set(Ue(c[0],l[0],a),Ue(c[1],l[1],a),Ue(c[2],l[2],a)),Math.hypot(c[0]-l[0],c[2]-l[2])>20&&this.pos.set(l[0],l[1],l[2]),this.yaw=$s(c[3],l[3],a),this.pitch=Ue(c[4],l[4],a),this.anim=l[5]&7,this.aim=!!(l[5]&8);const h=!!(l[5]&16);h!==this.ch.superOn&&this.ch.setSuper(h),this.weapon=l[6]|0,this.mode=l[7]|0,this.alive=!!o.alive,this.pass=o.pass;const u=r.car,f=o.car;if(f){const _=f[0]|0,g=f[1]|0;if(!this.car||this.car.type!==_){this.disposeCar();const E=Ks(_,ei[g]||"#ccc");this.scene.add(E),this.car={model:E,type:_,color:g,pos:new L,yaw:0,speed:0,hp:1,flags:0,steer:0,burnt:!1,def:nn[_]}}const d=this.car;d.color!==g&&!d.burnt&&(Jv(d.model,ei[g]||"#ccc"),d.color=g);const M=u&&(u[0]|0)===_?u:f,v=d.yaw;d.pos.set(Ue(M[2],f[2],a),Ue(M[3],f[3],a),Ue(M[4],f[4],a)),Math.hypot(M[2]-f[2],M[4]-f[4])>25&&d.pos.set(f[2],f[3],f[4]),d.yaw=$s(M[5],f[5],a),d.speed=Ue(M[6],f[6],a),d.hp=f[7],d.flags=f[8]|0;let x=d.yaw-v;for(;x>Math.PI;)x-=Math.PI*2;for(;x<-Math.PI;)x+=Math.PI*2;const A=Math.abs(d.speed)>1&&e>0?Math.max(-.6,Math.min(.6,x/e*d.def.len*.62/d.speed)):0;d.steer+=(A-d.steer)*Math.min(1,e*6),d.model.position.copy(d.pos),d.model.rotation.y=d.yaw,d.def.bike&&(d.model.rotation.z=-d.steer*Math.min(1,Math.abs(d.speed)/15)*1.2),d.flags&Fs&&!d.burnt&&(hf(d.model),d.burnt=!0),fo(d.model,e,d.speed,d.steer,!!(d.flags&pa),n),this.updateCarAudio(d)}else this.disposeCar();const p=this.ch,m=this.mode!==0;if(p.root.visible=this.alive||!0,p.setWeapon(m?-1:this.weapon),m){const _=this.mode===1&&this.car&&this.car.def.bike;p.root.visible=!!_,_&&ff(p,this.car.model)}else p.root.visible=!0,p.root.position.copy(this.pos),p.root.rotation.y=this.yaw,p.animate(this.alive?this.anim:4,e,0,this.aim,this.pitch);this.tag.visible=!0,this.tag.position.copy(m&&this.car&&this.mode===1?this.car.pos:this.pos).y+=m?2.6:2.35}updateCarAudio(t){if(!this.audio.ok)return;const e=this.audio.distGain(t.pos,8,140);if(t.flags&yu&&e>.01){this.engine||(this.engine=this.audio.engine());const i=Math.min(1,Math.abs(t.speed)/t.def.maxSpeed)*.85+.15;this.engine&&this.engine.set(i,e*.18,t.type===3?1:t.def.bike?2:0)}else this.engine&&(this.engine.stop(),this.engine=null);t.flags&Mu&&e>.01?(this.hornS||(this.hornS=this.audio.horn()),this.hornS&&this.hornS.set(e*.3)):this.hornS&&(this.hornS.stop(),this.hornS=null),t.flags&pa&&e>.01?(this.sirenS||(this.sirenS=this.audio.siren()),this.sirenS&&this.sirenS.set(e*.2)):this.sirenS&&(this.sirenS.stop(),this.sirenS=null)}disposeCar(){this.car&&(this.scene.remove(this.car.model),this.car=null),this.engine&&(this.engine.stop(),this.engine=null),this.hornS&&(this.hornS.stop(),this.hornS=null),this.sirenS&&(this.sirenS.stop(),this.sirenS=null)}dispose(){this.disposeCar(),this.scene.remove(this.ch.root),this.scene.remove(this.tag)}}class ox{constructor(t,e){this.id=e,this.scene=t,this.model=Ks(6,"#1b1b1b"),t.add(this.model),this.buf=[],this.pos=new L,this.yaw=0,this.speed=0,this.seen=0}push(t,e,n,i,r){this.buf.push({T:t,x:e,z:n,yaw:i,speed:r}),this.buf.length>30&&this.buf.shift()}update(t,e,n){const i=po(this.buf,t);if(!i)return;const[r,o,a]=i;this.pos.set(Ue(r.x,o.x,a),0,Ue(r.z,o.z,a)),this.yaw=$s(r.yaw,o.yaw,a),this.speed=Ue(r.speed,o.speed,a),this.model.position.copy(this.pos),this.model.rotation.y=this.yaw,fo(this.model,e,this.speed,0,!0,n)}dispose(){this.scene.remove(this.model)}}const wh=new Zt,Ch=new ni,ia=new wn,Lr=new L;function Ir(s,t,e,n){if(t.updateMatrixWorld(),wh.copy(t.matrixWorld).invert(),Ch.copy(s).applyMatrix4(wh),ia.min.set(-e.wid/2,.15,-e.len/2),ia.max.set(e.wid/2,e.hei+.1,e.len/2),!Ch.intersectBox(ia,Lr))return null;Lr.applyMatrix4(t.matrixWorld);const i=Lr.distanceTo(s.origin);return i<=n?{d:i,p:Lr.clone()}:null}class ax{constructor(t,e,n,i){this.id=e,this.scene=t,this.type=n,this.def=nn[n],this.model=Ks(n,ei[i]||"#ccc"),t.add(this.model),this.buf=[],this.pos=new L,this.yaw=0,this.speed=0,this.steer=0}push(t,e,n,i,r){this.buf.push({T:t,x:e,z:n,yaw:i,speed:r}),this.buf.length>30&&this.buf.shift()}update(t,e,n){const i=po(this.buf,t);if(!i)return;const[r,o,a]=i,c=this.yaw;this.pos.set(Ue(r.x,o.x,a),0,Ue(r.z,o.z,a)),this.yaw=$s(r.yaw,o.yaw,a),this.speed=Ue(r.speed,o.speed,a);let l=this.yaw-c;for(;l>Math.PI;)l-=Math.PI*2;for(;l<-Math.PI;)l+=Math.PI*2;const h=Math.abs(this.speed)>1&&e>0?Math.max(-.6,Math.min(.6,l/e*this.def.len*.62/this.speed)):0;this.steer+=(h-this.steer)*Math.min(1,e*6),this.model.position.copy(this.pos),this.model.rotation.y=this.yaw,fo(this.model,e,this.speed,this.steer,!1,n)}dispose(){this.scene.remove(this.model)}}const Ah=["#c0392b","#2980b9","#27ae60","#8e44ad","#f39c12","#16a085","#7f8c8d","#d35400","#2c3e50","#e84393"];class cx{constructor(t,e,n){this.id=e,this.scene=t,this.ch=Nc(Ah[n%Ah.length]),t.add(this.ch.root),this.buf=[],this.pos=new L,this.yaw=0,this.state=0,this.downT=0}push(t,e,n,i,r){this.buf.push({T:t,x:e,z:n,yaw:i,state:r}),this.buf.length>30&&this.buf.shift()}update(t,e,n,i){const r=po(this.buf,t);if(!r)return;const[o,a,c]=r;this.pos.set(Ue(o.x,a.x,c),.2,Ue(o.z,a.z,c)),Math.hypot(o.x-a.x,o.z-a.z)>10&&this.pos.set(a.x,.2,a.z),this.yaw=$s(o.yaw,a.yaw,c),this.state=a.state;const l=this.pos.distanceTo(n)<i;this.ch.root.visible=l,l&&(this.ch.root.position.copy(this.pos),this.ch.root.rotation.y=this.yaw,this.ch.animate(this.state===2?4:this.state===1?2:1,e,0,!1,0))}dispose(){this.scene.remove(this.ch.root)}}class lx{constructor(t){this.scene=t,this.items=[],this.tracerMat=new ic({color:"#ffe9a8",transparent:!0,opacity:.9}),this.flashMat=new en({color:"#ffd166",transparent:!0,opacity:.95,depthWrite:!1}),this.flashGeo=new Ys(.16,0),this.puffGeo=new Ys(1,0),this.sparkGeo=new Ae(.08,.08,.08)}add(t,e,n){this.scene.add(t),this.items.push({obj:t,life:e,t:0,update:n})}tracer(t,e,n){const i=new Re().setFromPoints([t.clone(),e.clone()]),r=n?new ic({color:n,transparent:!0,opacity:.9}):this.tracerMat.clone(),o=new Vv(i,r);this.add(o,.07,(c,l)=>{o.material.opacity=.9*(1-l)});const a=new It(this.flashGeo,this.flashMat);a.position.copy(t),a.scale.setScalar(1.4),this.add(a,.05,(c,l)=>a.scale.setScalar(1.4*(1-l)+.2))}beam(t,e){this.beamGeo||(this.beamGeo=new un(.035,.035,1,6,1,!0),this.beamGeo.rotateX(Math.PI/2),this.beamGeo.translate(0,0,.5),this.beamMat=new en({color:"#ff2a1a",transparent:!0,opacity:.95,depthWrite:!1,blending:ga}));const n=e.clone().sub(t),i=n.length();if(i<.01)return;const r=new L(-n.z,0,n.x).normalize().multiplyScalar(.06);for(const o of[-1,1]){const a=new It(this.beamGeo,this.beamMat);a.position.copy(t).addScaledVector(r,o),a.lookAt(e.clone().addScaledVector(r,o*.2)),a.scale.set(1,1,i),this.add(a,.08,(c,l)=>a.scale.set(1-l*.7,1-l*.7,i))}}impact(t,e="#d8d8d8"){const n=new en({color:e});for(let i=0;i<4;i++){const r=new It(this.sparkGeo,n);r.position.copy(t);const o=new L((Math.random()-.5)*4,Math.random()*4,(Math.random()-.5)*4);this.add(r,.35,(a,c,l)=>{r.position.addScaledVector(o,l),o.y-=15*l})}}explosion(t,e=1){const n=new It(this.puffGeo,new en({color:"#ff9f1c",transparent:!0,opacity:1,depthWrite:!1}));n.position.copy(t),this.add(n,.6,(r,o)=>{n.scale.setScalar((1+o*6)*e),n.material.opacity=1-o,n.material.color.setHSL(.1-o*.1,1,.55-o*.3)});const i=new qv("#ffaa55",60*e,40*e,1.5);i.position.copy(t).y+=2,this.add(i,.5,(r,o)=>{i.intensity=60*e*(1-o)});for(let r=0;r<10;r++){const o=new It(this.puffGeo,new Mn({color:"#555",transparent:!0,opacity:.8,flatShading:!0}));o.position.copy(t);const a=new L((Math.random()-.5)*8,3+Math.random()*6,(Math.random()-.5)*8).multiplyScalar(e),c=.6+Math.random()*.8;this.add(o,1.6+Math.random(),(l,h,u)=>{o.position.addScaledVector(a,u),a.multiplyScalar(1-u*2),o.scale.setScalar(c*(1+h*3)*e),o.material.opacity=.8*(1-h)})}for(let r=0;r<14;r++){const o=new It(this.sparkGeo,new en({color:"#ffcc66"}));o.position.copy(t);const a=new L((Math.random()-.5)*22,Math.random()*16,(Math.random()-.5)*22);this.add(o,.8,(c,l,h)=>{o.position.addScaledVector(a,h),a.y-=20*h})}}smoke(t,e=!1){const n=new It(this.puffGeo,new Mn({color:e?"#222":"#999",transparent:!0,opacity:.6,flatShading:!0}));n.position.copy(t),n.scale.setScalar(.3);const i=new L(Math.random()-.5,2+Math.random()*1.5,Math.random()-.5);this.add(n,1.5,(r,o,a)=>{n.position.addScaledVector(i,a),n.scale.setScalar(.3+o*1.4),n.material.opacity=.6*(1-o)})}flame(t){const e=new It(this.puffGeo,new en({color:"#ff7b00",transparent:!0,opacity:.9,depthWrite:!1}));e.position.copy(t),e.scale.setScalar(.4),this.add(e,.5,(n,i,r)=>{e.position.y+=r*3,e.scale.setScalar(.5*(1-i)+.1),e.material.opacity=.9*(1-i)})}update(t){for(let e=this.items.length-1;e>=0;e--){const n=this.items[e];n.t+=t;const i=Math.min(1,n.t/n.life);n.update&&n.update(n,i,t),n.t>=n.life&&(this.scene.remove(n.obj),n.obj.geometry&&n.obj.geometry!==this.flashGeo&&n.obj.geometry!==this.puffGeo&&n.obj.geometry!==this.sparkGeo&&n.obj.geometry!==this.beamGeo&&n.obj.geometry.dispose(),n.obj.material&&n.obj.material!==this.flashMat&&n.obj.material!==this.tracerMat&&n.obj.material!==this.beamMat&&n.obj.material.dispose(),this.items.splice(e,1))}}}const Rt=s=>document.getElementById(s),Nn=s=>String(s).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),es=s=>s.toLocaleString("fr-FR")+" $";class hx{constructor(){this.el=Rt("hud"),this.notesEl=Rt("notes"),this.mm=Rt("minimap").getContext("2d"),this.wheelSel=0,this.vSel=0,this.vColor=0,this.bigT=0,this.hitT=0,this.buildWheel()}show(t){this.el.classList.toggle("hidden",!t)}setHealth(t,e,n=100,i=100){Rt("hpBar").style.width=Math.max(0,t/n*100)+"%",Rt("hpBar").style.background=t<n*.3?"#ff3b3b":"#4cd964",Rt("arBar").style.width=Math.max(0,e/i*100)+"%",Rt("bars").style.width=200*Math.max(1,n/100)+"px"}damageDir(t){const e=Rt("dmgDir");e.style.transform=`rotate(${t}rad)`,e.style.transition="none",e.style.opacity=1,requestAnimationFrame(()=>{e.style.transition="opacity 1s",e.style.opacity=0})}damageNumber(t,e,n,i){const r=document.createElement("div");r.textContent=n,i&&(r.className="crit"),r.style.left=t+"px",r.style.top=e+"px",Rt("dmgNums").appendChild(r),requestAnimationFrame(()=>{r.style.transform=`translate(-50%, -${90+Math.random()*30}%) translateY(-40px)`,r.style.opacity=0}),setTimeout(()=>r.remove(),800)}aimTarget(t,e,n){const i=Rt("aimTarget");if(t==null){i.style.display="none";return}i.style.display="block",i.style.left=t+"px",i.style.top=e+"px",i.classList.toggle("lock",!!n)}showUpgrades(t,e,n,i,r){const o=Rt("upmenu");o.classList.toggle("hidden",!t),t&&(o.innerHTML=`<h2>Améliorations du personnage</h2><div class="sub">Argent : <b style="color:#7dd87d">${n.toLocaleString("fr-FR")} $</b> — gagné en braquant, encaissé une fois la police semée. Progression sauvegardée sur cet appareil.</div>
      <div class="grid">${kn.map((a,c)=>{const l=e[c]|0,h=Tu(l),u=l>=ss?"<button disabled>Max</button>":`<button data-u="${c}" ${n<h?"disabled":""}>${h.toLocaleString("fr-FR")} $</button>`;return`<div class="up"><div class="ic">${a.icon}</div><div class="tx"><b>${a.name}</b> <span style="opacity:.6">niv. ${l}/${ss}</span><small>${a.desc}</small><div class="pips">${Array.from({length:ss},(f,p)=>`<i class="${p<l?"on":""}"></i>`).join("")}</div></div>${u}</div>`}).join("")}</div>
      <div class="row"><button id="upClose" class="alt">Fermer (U / Échap)</button></div>`,o.querySelectorAll("button[data-u]").forEach(a=>a.onclick=()=>i(+a.dataset.u)),Rt("upClose").onclick=r)}setMoney(t,e){Rt("money").textContent=es(t),Rt("pending").textContent=e>0?`Butin : ${es(e)} — semez la police !`:""}setWanted(t,e){let n="";for(let i=0;i<5;i++)n+=`<span class="${i<t?"on":"off"}">★</span>`;Rt("stars").innerHTML=n,Rt("stars").classList.toggle("flash",!!e&&t>0)}setWeapon(t,e,n){const i=se[t];Rt("wName").textContent=`${t+1}. ${i.name}`,Rt("wAmmo").textContent=n?"Recharge…":i.mag?`${e} / ∞`:"∞"}setVehicle(t){Rt("speedo").classList.toggle("hidden",!t),t&&(Rt("speedVal").textContent=Math.round(Math.abs(t.speed)*3.6),Rt("carHp").style.width=Math.max(0,t.hp/t.def.hp*100)+"%",Rt("carName").textContent=`${t.def.name} (${t.def.cls})${t.def.siren?" — G : sirène":""}`)}setPrompt(t){const e=Rt("prompt");if(!t){e.style.display="none";return}e.innerHTML=t,e.style.display="block"}setCrosshair(t,e){Rt("crosshair").style.display=t&&!e?"block":"none",Rt("scope").classList.toggle("on",!!e)}hitmarker(t){const e=Rt("hitmarker");e.classList.toggle("kill",!!t),e.classList.add("show"),clearTimeout(this.hitTO),this.hitTO=setTimeout(()=>e.classList.remove("show"),120)}damageFlash(t){const e=Rt("vignette");e.style.transition="none",e.style.opacity=Math.min(1,.3+t/40),requestAnimationFrame(()=>{e.style.transition="opacity .6s",e.style.opacity=0})}setLowHealth(t){t<25&&t>0&&(Rt("vignette").style.opacity=.35)}note(t,e=!1){if(e){const i=Rt("bigNote");i.textContent=t,i.style.opacity=1,clearTimeout(this.bigTO),this.bigTO=setTimeout(()=>{i.style.opacity=0},3500);return}const n=document.createElement("div");for(n.textContent=t,this.notesEl.appendChild(n);this.notesEl.children.length>5;)this.notesEl.firstChild.remove();setTimeout(()=>n.remove(),6e3)}kill(t,e,n,i,r){const o=document.createElement("div"),a=r===-1?"écrasé":r===ti.rocket&&!t?"explosion":se[r]?se[r].name:"";for(o.innerHTML=t&&t!==n?`<span style="color:${e}">${Nn(t)}</span> ➜ <span style="color:${i}">${Nn(n)}</span> <small>(${Nn(a)})</small>`:`<span style="color:${i}">${Nn(n)}</span> est K.O.`,Rt("killfeed").appendChild(o);Rt("killfeed").children.length>4;)Rt("killfeed").firstChild.remove();setTimeout(()=>o.remove(),6e3)}chat(t,e,n){const i=document.createElement("div");i.innerHTML=t?`<b style="color:${e}">${Nn(t)} :</b> ${Nn(n)}`:`<i>${Nn(n)}</i>`;const r=Rt("chatLog");for(r.appendChild(i);r.children.length>8;)r.firstChild.remove();setTimeout(()=>i.classList.add("old"),9e3)}openChat(t){Rt("chat").classList.toggle("open",t);const e=Rt("chatInput");e.classList.toggle("hidden",!t),t?(e.value="",setTimeout(()=>e.focus(),0)):e.blur()}setHeist(t,e){Rt("heistBar").classList.toggle("hidden",e==null),e!=null&&(Rt("heistName").textContent=`Braquage en cours : ${t} — restez dans la zone !`,Rt("heistFill").style.width=Math.min(100,e*100)+"%")}showDeath(t,e=""){Rt("death").classList.toggle("hidden",!t),Rt("deathMsg").textContent=e}clickToPlay(t){Rt("clickToPlay").classList.toggle("hidden",!t)}setRoom(t){Rt("roomTag").textContent=`Salon ${t} — Tab : classement · T : chat · M : véhicules`}buildWheel(t=!1){const e=Rt("wheel");this.wheelList=se.map((r,o)=>o).filter(r=>!se[r].secret||t);const n=this.wheelList;let i='<div class="center">Roue des armes<br><small>relâcher pour choisir</small></div>';n.forEach((r,o)=>{const a=se[r],c=o/n.length*Math.PI*2-Math.PI/2;i+=`<div class="slot" data-i="${r}" style="left:${220+Math.cos(c)*150}px;top:${220+Math.sin(c)*150}px">${a.name}<small>[${r+1}]</small></div>`}),e.innerHTML=i}showWheel(t,e,n=!1){Rt("wheel").classList.toggle("hidden",!t),t&&(this.buildWheel(n),this.wheelSel=e,this.wheelVec={x:0,y:0},this.markWheel())}wheelMouse(t,e){const n=this.wheelVec;n.x+=t,n.y+=e;const i=Math.hypot(n.x,n.y);if(i>120&&(n.x*=120/i,n.y*=120/i),i>25){let r=Math.atan2(n.y,n.x)+Math.PI/2;r<0&&(r+=Math.PI*2);const o=this.wheelList;this.wheelSel=o[Math.round(r/(Math.PI*2)*o.length)%o.length],this.markWheel()}}markWheel(){document.querySelectorAll("#wheel .slot").forEach(t=>t.classList.toggle("sel",+t.dataset.i===this.wheelSel))}showVehicleMenu(t,e,n){const i=Rt("vmenu");if(i.classList.toggle("hidden",!t),!t)return;const r=()=>{i.innerHTML=`<h2>Véhicules — tout est débloqué</h2><div class="grid">${nn.map((o,a)=>`<div class="veh ${a===this.vSel?"sel":""}" data-i="${a}"><b>${o.name}</b><span>${o.cls}</span><i>${Math.round(o.maxSpeed*3.6)} km/h · ${o.hp} PV</i></div>`).join("")}</div>
        <div class="label">Couleur</div><div class="colors">${ei.map((o,a)=>`<div data-c="${a}" class="${a===this.vColor?"sel":""}" style="background:${o}"></div>`).join("")}</div>
        <div class="row"><button id="vSpawn" class="big">Faire apparaître (Entrée)</button><button id="vClose" class="alt">Fermer (M / Échap)</button></div>`,i.querySelectorAll(".veh").forEach(o=>o.onclick=()=>{this.vSel=+o.dataset.i,r()}),i.querySelectorAll(".colors div").forEach(o=>o.onclick=()=>{this.vColor=+o.dataset.c,r()}),Rt("vSpawn").onclick=()=>e(this.vSel,this.vColor),Rt("vClose").onclick=n};r()}showScores(t,e,n){const i=Rt("scoreboard");if(i.classList.toggle("hidden",!t),!t)return;const r=[...e].sort((a,c)=>(c[13]||0)-(a[13]||0)||c[3]-a[3]),o=a=>(a[14]||[]).reduce((c,l)=>c+l,0);i.innerHTML=`<h2>Classement</h2><table><tr><th>#</th><th>Joueur</th><th>Gagné (salon)</th><th>Argent</th><th>Butin</th><th>Niv.</th><th>K.O.</th><th>Morts</th><th>★</th></tr>${r.map((a,c)=>`<tr${a[0]===n?' style="font-weight:800"':""}><td>${c+1}</td><td><span style="color:${a[2]}">●</span> ${Nn(a[1])}${a[11]?" 👑":""}${a[12]?"":" <small>(déconnecté)</small>"}</td><td>${es(a[13]||0)}</td><td>${es(a[3])}</td><td>${es(a[4])}</td><td>${o(a)}</td><td>${a[5]}</td><td>${a[6]}</td><td>${a[7]}</td></tr>`).join("")}</table>`}topRight(t){const e=[...t].sort((n,i)=>(i[13]||0)-(n[13]||0));Rt("topright").innerHTML=e.map(n=>`<div><span style="color:${n[2]}">●</span> ${Nn(n[1])} — ${es(n[13]||0)} gagnés${n[7]?" "+"★".repeat(n[7]):""}</div>`).join("")}minimap(t,e,n,i,r,o,a){const c=this.mm,l=200,h=150,u=l/2/h,f=Math.sin(n),p=Math.cos(n),m=(v,x)=>{const A=v-e.x,E=x-e.z;return[l/2+(-A*p+E*f)*u,l/2-(A*f+E*p)*u]},_=(v,x,A,E,w)=>{c.fillStyle=w,c.beginPath();const R=[m(v,x),m(A,x),m(A,E),m(v,E)];c.moveTo(R[0][0],R[0][1]);for(let b=1;b<4;b++)c.lineTo(R[b][0],R[b][1]);c.closePath(),c.fill()},g=(v,x,A,E)=>A>e.x-h*1.5&&v<e.x+h*1.5&&E>e.z-h*1.5&&x<e.z+h*1.5;c.save(),c.clearRect(0,0,l,l),c.beginPath(),c.arc(l/2,l/2,l/2,0,Math.PI*2),c.clip(),c.fillStyle="#7fae6a",c.fillRect(0,0,l,l),_(-ge,-ge,ge,ge,"#4a4e55");for(const v of t.blocks)g(v.x0,v.z0,v.x1,v.z1)&&_(v.x0,v.z0,v.x1,v.z1,v.type==="park"?"#6fae55":"#b9bcc2");for(const v of t.obstacles)v.kind!=="tree"&&g(v.x0,v.z0,v.x1,v.z1)&&_(v.x0,v.z0,v.x1,v.z1,"#868b95");const d=(v,x,A,E,w,R=!0)=>{let b=v-e.x,y=x-e.z;const P=Math.hypot(b,y);if(P>h*.9){if(!R)return;b*=h*.9/P,y*=h*.9/P}const[N,O]=m(e.x+b,e.z+y);c.beginPath(),c.arc(N,O,A,0,Math.PI*2),c.fillStyle=E,c.fill(),c.strokeStyle="#000",c.lineWidth=1.5,c.stroke(),w&&(c.fillStyle="#000",c.font="bold 10px sans-serif",c.textAlign="center",c.textBaseline="middle",c.fillText(w,N,O+.5))};for(const v of a)v.active&&d(v.x,v.z,3,v.kind==="health"?"#ff5a5a":v.kind==="armor"?"#4aa3ff":"#4cd964","",!1);t.garage&&d(t.garage.x,t.garage.z,7,"#ff9f1c","G");for(const v of o)d(v.x,v.z,7,v.active?"#ff3b3b":v.ready?"#ffd166":"#777","$");const M=Math.floor(performance.now()/250)%2;for(const v of r)d(v.x,v.z,4.5,M?"#ff3b3b":"#3b6bff","",!1);for(const v of i)d(v.x,v.z,5,v.color);if(this.mmExtra)for(const v of this.mmExtra)d(v.x,v.z,2.2,"#dddddd","",!1);c.restore(),c.save(),c.translate(l/2,l/2),c.rotate(this.arrowRot||0),c.fillStyle="#fff",c.strokeStyle="#000",c.lineWidth=1.5,c.beginPath(),c.moveTo(0,-8),c.lineTo(6,6),c.lineTo(0,3),c.lineTo(-6,6),c.closePath(),c.fill(),c.stroke(),c.restore()}}class ux{constructor(t){this.canvas=t,this.codes=new Set,this.pressed=new Set,this.mouse={dx:0,dy:0,left:!1,right:!1,leftPressed:!1,wheel:0},this.locked=!1,this.typing=!1,this.onKey=()=>{},addEventListener("keydown",e=>{this.typing||(e.code==="Tab"&&e.preventDefault(),e.repeat||(this.pressed.add(e.code),this.pressed.add((e.key||"").toLowerCase())),this.codes.add(e.code),this.onKey(e))}),addEventListener("keyup",e=>{this.codes.delete(e.code)}),addEventListener("blur",()=>{this.codes.clear(),this.mouse.left=this.mouse.right=!1}),addEventListener("mousemove",e=>{this.locked&&(this.mouse.dx+=e.movementX,this.mouse.dy+=e.movementY)}),addEventListener("mousedown",e=>{this.locked&&(e.button===0&&(this.mouse.left=!0,this.mouse.leftPressed=!0),e.button===2&&(this.mouse.right=!0))}),addEventListener("mouseup",e=>{e.button===0&&(this.mouse.left=!1),e.button===2&&(this.mouse.right=!1)}),addEventListener("wheel",e=>{this.locked&&(this.mouse.wheel+=Math.sign(e.deltaY))},{passive:!0}),addEventListener("contextmenu",e=>e.preventDefault()),document.addEventListener("pointerlockchange",()=>{this.locked=document.pointerLockElement===t,this.locked||(this.mouse.left=this.mouse.right=!1)})}lock(){if(!this.locked){const t=this.canvas.requestPointerLock();t&&t.catch&&t.catch(()=>{})}}unlock(){document.pointerLockElement&&document.exitPointerLock()}down(...t){return t.some(e=>this.codes.has(e))}hit(...t){return t.some(e=>this.pressed.has(e))}get fwd(){return(this.down("KeyW","ArrowUp")?1:0)-(this.down("KeyS","ArrowDown")?1:0)}get side(){return(this.down("KeyD","ArrowRight")?1:0)-(this.down("KeyA","ArrowLeft")?1:0)}endFrame(){this.pressed.clear(),this.mouse.dx=this.mouse.dy=0,this.mouse.leftPressed=!1,this.mouse.wheel=0}}const sa=nn[6],fx=960*1e3,Rh={high:{ratio:1.5,shadows:!0,soft:!0,pedDist:140,aa:!0},medium:{ratio:1,shadows:!0,soft:!1,pedDist:100,aa:!0},low:{ratio:.75,shadows:!1,soft:!1,pedDist:70,aa:!1}},dx=()=>[Xt("#fffbe0",{emissive:"#fff6c0",emissiveIntensity:.8})],px=new L(0,1,0);function Dr(s,t,e){const n=e.len/2-e.wid/2,i=Math.sin(t),r=Math.cos(t),o=e.bike?.55:e.wid/2+.1;return e.bike?[{x:s.x+i*.5,z:s.z+r*.5,r:o},{x:s.x-i*.5,z:s.z-r*.5,r:o}]:[{x:s.x+i*n,z:s.z+r*n,r:o},{x:s.x-i*n,z:s.z-r*n,r:o}]}class mx{constructor(t,e,n,i="high"){this.quality=Rh[i]?i:"high";const r=this.Q=Rh[this.quality];this.net=t,this.audio=e,this.myId=n.id,this.myName=n.name,this.myColor=n.color,this.code=n.code,this.map=bu(),this.renderer=new Nv({antialias:r.aa,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(devicePixelRatio,r.ratio)),this.renderer.setSize(innerWidth,innerHeight),this.renderer.shadowMap.enabled=r.shadows,this.renderer.shadowMap.type=r.soft?Au:_c,this.renderer.toneMapping=Ru,this.renderer.toneMappingExposure=1.05,this.renderer.outputColorSpace=Oe,document.getElementById("app").appendChild(this.renderer.domElement),this.scene=new Ov,this.camera=new je(70,innerWidth/innerHeight,.1,1500),this.world=Qv(this.scene,this.map,this.quality),this.fx=new lx(this.scene),this.hud=new hx,this.input=new ux(this.renderer.domElement),this.input.onKey=a=>this.onKey(a),addEventListener("keyup",a=>this.onKeyUp(a)),addEventListener("resize",()=>this.resize()),this.renderer.domElement.addEventListener("click",()=>{this.menuOpen()||(this.input.lock(),this.audio.init())}),document.addEventListener("pointerlockchange",()=>this.hud.clickToPlay(!this.input.locked&&!this.menuOpen())),this.boxes=this.map.obstacles.map(a=>new wn(new L(a.x0,0,a.z0),new L(a.x1,a.h+ae,a.z1))),this.ch=Nc(this.myColor),this.scene.add(this.ch.root);const o=this.map.spawns[(this.myId-1)%this.map.spawns.length];this.pos=new L(o[0],ae,o[1]),this.vy=0,this.onGround=!0,this.yaw=Math.PI,this.camYaw=Math.PI,this.camPitch=-.15,this.alive=!0,this.hp=100,this.armor=0,this.money=0,this.pending=0,this.wanted=0,this.weapon=ti.pistol,this.superOn=!1,this.flying=!1,this.flyVel=new L,this.kbVel=new L,this.ammo=se.map(a=>a.mag),this.reloadT=0,this.fireCd=0,this.aiming=!1,this.anim=0,this.car=null,this.driving=!1,this.passengerOf=0,this.camDist=4,this.camShake=0,this.lastCamInput=0,this.carCamYaw=0,this.camDir=new L(0,0,-1),this.remotes=new Map,this.traffic=new Map,this.peds=new Map,this.up=Eu(),this.maxHp=100,this.maxArmor=100,this.upOpen=!1,this.skids=[],this.skidT=0,this.lastHitPoint=null,this.assistTarget=null,this.night=0,this.police=new Map,this.info=new Map,this.stats=[],this.rockets=[],this.sendT=0,this.offset=null,this.pickTimes={},this.ramTimes={},this.alarmT=0,this.chatOpen=!1,this.vmenuOpen=!1,this.wheelOpen=!1,this.scoresOpen=!1,this.pickups=this.map.pickups.map(a=>{const c=nx(a.kind);return c.position.set(a.x,ae+.8,a.z),this.scene.add(c),{...a,active:!0,mesh:c}}),this.heists=this.map.heists.map(a=>{const c=ex(a);return this.scene.add(c),{...a,active:!1,progress:0,ready:!0,readyAt:0,mesh:c}}),this.display=(this.map.garage?this.map.garage.slots:[]).map(a=>{const c=Ks(a.v,ei[(a.v*3+1)%ei.length]);return c.position.set(a.x,ae,a.z),c.rotation.y=a.yaw,this.scene.add(c),{...a,model:c,color:(a.v*3+1)%ei.length,def:nn[a.v]}}),this.engine=null,this.hornS=null,this.sirenS=null,this.policeSiren=null,this.setupNet(),this.hud.show(!0),this.hud.setRoom(this.code),this.hud.setWanted(0),this.hud.clickToPlay(!0),this.last=performance.now(),this.running=!0,this.raf=requestAnimationFrame(a=>this.frame(a))}resize(){this.camera.aspect=innerWidth/innerHeight,this.camera.updateProjectionMatrix(),this.renderer.setSize(innerWidth,innerHeight)}menuOpen(){return this.chatOpen||this.vmenuOpen||this.upOpen}setupNet(){const t=this.net;this.unsubs=[];const e={on:(n,i)=>this.unsubs.push(t.on(n,i))};e.on("s",n=>this.onSnap(n)),e.on("st",n=>this.onStats(n.s)),e.on("n",n=>this.hud.note(n.m,!!n.big)),e.on("c",n=>{this.hud.chat(n.n,n.col,n.m),this.audio.blip(1200,.04,"sine",.06)}),e.on("f",n=>this.onRemoteFire(n)),e.on("ex",n=>{n.by!==this.myId&&this.explosionAt(new L(n.p[0],n.p[1],n.p[2]),n.k)}),e.on("dmg",n=>{if(this.hud.damageFlash(n.a),this.audio.hurt(),n.from){const i=Math.atan2(n.from[0]-this.pos.x,n.from[1]-this.pos.z);this.hud.damageDir(-(i-this.camYaw))}if(n.by>0){const i=this.remotes.get(n.by);i&&(this.lastAttacker=i.name)}}),e.on("hit",n=>{if(this.hud.hitmarker(n.k),this.audio.hit(n.k),n.a&&this.lastHitPoint){const i=this.lastHitPoint.p.clone().project(this.camera);i.z<1&&this.hud.damageNumber((i.x+1)/2*innerWidth,(1-i.y)/2*innerHeight,n.a,this.lastHitPoint.hs)}}),e.on("bought",n=>{this.audio.cash(),this.hud.note(`${kn[n.u].icon} ${kn[n.u].name} niveau ${n.l} !`)}),e.on("jacked",n=>{this.spawnVehicle(n.v,n.c,{x:n.x,z:n.z,yaw:n.yaw}),this.car&&(this.car.hp=Math.round(this.car.def.hp*Math.max(.2,n.hp))),this.hud.note("Véhicule volé !")}),e.on("k",n=>{this.hud.kill(n.a,n.ac,n.v,n.vc,n.w),n.vid===this.myId&&this.die(n.a&&n.a!==n.v?`Mis K.O. par ${n.a}`:"Vous êtes K.O.")}),e.on("rs",n=>this.respawn(n.p)),e.on("vd",n=>{this.car&&(this.car.damage(n.a),this.driving&&this.hud.damageFlash(n.a/6),Array.isArray(n.push)&&(this.car.vel.x+=n.push[0],this.car.vel.y+=n.push[2]))}),e.on("kb",n=>{!Array.isArray(n.v)||this.driving||this.passengerOf||(this.kbVel.set(n.v[0],0,n.v[2]),n.v[1]>0&&!this.flying&&(this.vy=Math.max(this.vy,n.v[1]),this.onGround=!1),this.camShake=Math.max(this.camShake,Math.min(.8,Math.hypot(n.v[0],n.v[2])/30)))}),e.on("pk",n=>{const i=this.pickups.find(r=>r.id===n.id);i&&(i.active=!!n.a,i.mesh.visible=i.active,!n.a&&n.by===this.myId&&(this.audio.pickup(),n.kind==="cash"&&this.audio.cash(),this.hud.note({health:"+50 santé",armor:"+50 gilet pare-balles",cash:"+500 $"}[n.kind])))}),e.on("h",n=>{const i=this.heists.find(r=>r.id===n.id);if(i&&(n.s==="start"&&(i.active=!0,i.progress=0,this.hud.note(`${n.by} lance le braquage : ${i.name} !`,!0),this.audio.alarm(new L(i.x,0,i.z))),n.s==="fail"&&(i.active=!1,i.ready=!1,i.readyAt=performance.now()+2e4,this.hud.note(`Braquage raté : ${i.name}`,!0)),n.s==="done")){i.active=!1,i.ready=!1,i.readyAt=performance.now()+i.cooldown*1e3;const r=n.crew.includes(this.myName);this.hud.note(r?`Braquage réussi ! +${n.share.toLocaleString("fr-FR")} $ de butin — semez la police !`:`${n.crew.join(", ")} ont braqué ${i.name}`,!0),r&&this.audio.cash()}}),e.on("gone",n=>{const i=this.remotes.get(n.id);i&&(i.dispose(),this.remotes.delete(n.id))}),e.on("lobby",n=>{for(const i of n.players)this.info.set(i.id,{name:i.name,color:i.color})})}onSnap(t){const e=performance.now(),n=t.T-e;this.offset=this.offset==null?n:this.offset+(n-this.offset)*.05;const i=new Set;for(const[c,l,h,u,f]of t.P){if(c===this.myId)continue;i.add(c);let p=this.remotes.get(c);if(!p){const m=this.info.get(c)||{name:"Joueur "+c,color:"#ccc"};p=new rx(this.scene,c,m.name,m.color,this.audio),this.remotes.set(c,p)}p.push(t.T,l,h,u,f)}for(const[c,l]of this.remotes)!i.has(c)&&e-l.lastSeen>2500&&(l.dispose(),this.remotes.delete(c));const r=new Set,o=new Set;for(const[c,l,h,u,f,p,m]of t.R||[]){o.add(c);let _=this.traffic.get(c);_||(_=new ax(this.scene,c,l,h),this.traffic.set(c,_)),_.push(t.T,u,f,p,m)}for(const[c,l]of this.traffic)o.has(c)||(l.dispose(),this.traffic.delete(c));const a=new Set;for(const[c,l,h,u,f,p]of t.N||[]){a.add(c);let m=this.peds.get(c);m||(m=new cx(this.scene,c,p),this.peds.set(c,m)),m.push(t.T,l,h,u,f)}for(const[c,l]of this.peds)a.has(c)||(l.dispose(),this.peds.delete(c));for(const[c,l,h,u,f]of t.C){r.add(c);let p=this.police.get(c);p||(p=new ox(this.scene,c),this.police.set(c,p)),p.push(t.T,l,h,u,f)}for(const[c,l]of this.police)r.has(c)||(l.dispose(),this.police.delete(c));for(const c of this.heists)c.active=!1;for(const[c,l]of t.H){const h=this.heists.find(u=>u.id===c);h&&(h.active=!0,h.progress=l)}}onStats(t){this.stats=t;for(const e of t){this.info.set(e[0],{name:e[1],color:e[2]});const n=this.remotes.get(e[0]);if(n&&n.setInfo(e[1],e[2]),e[0]===this.myId){const i=this.money;this.money=e[3],this.pending=e[4],this.wanted=e[7],this.hp=e[8],this.armor=e[9],e[14]&&(this.up=ma(e[14])),this.maxHp=e[15]||100,this.maxArmor=e[16]||100;try{localStorage.setItem("cl-profile",JSON.stringify({money:this.money+this.pending,up:this.up}))}catch{}this.upOpen&&this.openUpgrades(),!e[10]&&this.alive&&this.die("Vous êtes K.O."),this.money>i+600&&this.audio.cash()}}this.hud.setMoney(this.money,this.pending),this.hud.setHealth(this.hp,this.armor,this.maxHp,this.maxArmor),this.hud.topRight(t),this.scoresOpen&&this.hud.showScores(!0,this.stats,this.myId)}onRemoteFire(t){const e=new L(t.o[0],t.o[1],t.o[2]),n=new L(t.e[0],t.e[1],t.e[2]),i=se[t.w];if(i&&i.melee){const r=this.remotes.get(t.id);r&&r.ch.punch(),this.audio.punch(e,!1,!!t.s);return}if(i&&i.beam){this.fx.beam(e,n),this.fx.impact(n,"#ff3020"),this.audio.laser(e);return}t.r?this.spawnRocket(e,n.clone().sub(e).normalize(),!1,n.distanceTo(e)):(this.fx.tracer(e,n,t.id<0?"#9fc3ff":null),this.fx.impact(n)),this.audio.shot(t.w,e)}onKey(t){const e=(t.key||"").toLowerCase();if(this.upOpen){(t.code==="Escape"||e==="u")&&this.closeUpgrades();return}if(this.vmenuOpen){(t.code==="Escape"||e==="m")&&this.closeVehicleMenu(),t.code==="Enter"&&this.spawnVehicle(this.hud.vSel,this.hud.vColor);return}if(t.code==="KeyT"&&!this.chatOpen){t.preventDefault(),this.chatOpen=!0,this.input.typing=!0,this.hud.openChat(!0);const n=document.getElementById("chatInput");n.onkeydown=i=>{if(i.stopPropagation(),i.key==="Enter"){const r=n.value.trim();r.startsWith("/")?this.command(r):r&&this.net.send({t:"c",m:r}),this.closeChat()}i.key==="Escape"&&this.closeChat()};return}if(e==="m"){this.openVehicleMenu();return}if(e==="u"){this.openUpgrades();return}t.code==="Tab"&&(this.scoresOpen=!0,this.hud.showScores(!0,this.stats,this.myId)),t.code==="KeyQ"&&!this.wheelOpen&&(this.wheelOpen=!0,this.hud.showWheel(!0,this.weapon,this.superOn))}onKeyUp(t){t.code==="Tab"&&(this.scoresOpen=!1,this.hud.showScores(!1)),t.code==="KeyQ"&&this.wheelOpen&&(this.wheelOpen=!1,this.hud.showWheel(!1),this.selectWeapon(this.hud.wheelSel))}closeChat(){this.chatOpen=!1,this.input.typing=!1,this.hud.openChat(!1),setTimeout(()=>this.input.lock(),0)}openVehicleMenu(){this.vmenuOpen=!0,this.input.unlock(),this.hud.showVehicleMenu(!0,(t,e)=>this.spawnVehicle(t,e),()=>this.closeVehicleMenu())}openUpgrades(){this.upOpen=!0,this.input.unlock(),this.hud.showUpgrades(!0,this.up,this.money,t=>this.net.send({t:"buy",u:t}),()=>this.closeUpgrades())}closeUpgrades(){this.upOpen=!1,this.hud.showUpgrades(!1),this.input.lock()}closeVehicleMenu(){this.vmenuOpen=!1,this.hud.showVehicleMenu(!1),this.input.lock()}command(t){const e=t.slice(1).toLowerCase().split(/\s+/)[0];e==="superman"||e==="super"?this.setSuper(!this.superOn):this.hud.note("Commande inconnue")}setSuper(t){this.superOn=t,this.ch.setSuper(t),this.net.send({t:"super",on:t}),t?(this.audio.whoosh(.5),this.hud.note("🦸 Mode Superman — V : voler · 8 : yeux laser · poings surpuissants",!0)):(this.flying=!1,se[this.weapon].secret&&this.selectWeapon(ti.fists),this.hud.note("Mode Superman désactivé"))}selectWeapon(t){t===this.weapon||!se[t]||se[t].secret&&!this.superOn||(this.weapon=t,this.reloadT=0,this.fireCd=.25,this.audio.click())}spawnVehicle(t,e,n=null){if(this.vmenuOpen&&this.closeVehicleMenu(),!this.alive)return;this.passengerOf&&this.exitPassenger();let i,r,o;if(n)i=n.x,r=n.z,o=n.yaw;else if(this.driving&&this.car)i=this.car.pos.x,r=this.car.pos.z,o=this.car.yaw;else{const l=2.5+nn[t].len/2;o=this.camYaw,i=this.pos.x+Math.sin(o)*l,r=this.pos.z+Math.cos(o)*l,o+=Math.PI/2}const a={x:i,z:r};Jn(this.map,a,nn[t].wid/2+.3),Jn(this.map,a,nn[t].wid/2+.3);const c=this.driving;this.car&&this.removeCar(),this.car=new ix(this.scene,t,ei[e],a.x,a.z,o,{speed:ld(this.up),hp:hd(this.up)}),this.car.colorIdx=e,this.car.onDestroyed=()=>this.onCarDestroyed(),this.hud.note(`${nn[t].name} prête !`),(c||n)&&this.enterCar()}removeCar(){this.driving&&this.exitCar(!0),this.car.dispose(),this.car=null}enterCar(){!this.car||this.car.dead||(this.driving=!0,this.car.occupied=!0,this.carCamYaw=this.car.yaw,this.camYaw=this.car.yaw,this.audio.init())}exitCar(t){if(this.justExited=!0,!this.car){this.driving=!1;return}this.driving=!1,this.car.occupied=!1,this.car.horn=!1;const e=this.car.def.wid/2+.8,n={x:this.car.pos.x+Math.cos(this.car.yaw)*e,z:this.car.pos.z-Math.sin(this.car.yaw)*e};Jn(this.map,n,.45),this.pos.set(n.x,Br(this.map,n.x,n.z),n.z),this.yaw=this.car.yaw,this.camYaw=this.car.yaw,this.engine&&(this.engine.stop(),this.engine=null),this.hornS&&(this.hornS.stop(),this.hornS=null)}onCarDestroyed(){const t=this.car,e=t.pos.clone().setY(t.pos.y+.8);this.net.send({t:"ex",p:[pt(e.x),pt(e.y),pt(e.z)],k:"c"}),this.explosionAt(e,"c",!0),this.driving&&this.exitCar(),t.siren=!1,setTimeout(()=>{this.car===t&&(t.dispose(),this.car=null)},1e4)}enterPassenger(t){this.passengerOf=t.id,this.hud.note(`Passager de ${t.name} — F pour descendre, tir libre`)}exitPassenger(){this.justExited=!0;const t=this.remotes.get(this.passengerOf);if(this.passengerOf=0,t&&t.car){const e=t.car.def.wid/2+.8,n={x:t.car.pos.x-Math.cos(t.car.yaw)*e,z:t.car.pos.z+Math.sin(t.car.yaw)*e};Jn(this.map,n,.45),this.pos.set(n.x,Br(this.map,n.x,n.z),n.z)}}die(t){this.alive&&(this.alive=!1,this.flying=!1,this.driving&&this.exitCar(),this.passengerOf&&this.exitPassenger(),this.hud.showDeath(!0,t+" — réapparition à l'hôpital…"),this.aiming=!1)}respawn(t){this.alive=!0,this.hp=this.maxHp,this.pos.set(t[0],t[1],t[2]),this.vy=0,this.ammo=se.map(e=>e.mag),this.reloadT=0,this.kbVel.set(0,0,0),this.hud.showDeath(!1),this.hud.setHealth(this.maxHp,0,this.maxHp,this.maxArmor)}raycast(t,e,n=0){let i=null;const r=(c,l,h,u={})=>{c>=n&&c<=e&&(!i||c<i.d)&&(i={d:c,p:l,target:h,...u})},o=new L;for(const c of this.boxes)t.intersectBox(c,o)&&r(o.distanceTo(t.origin),o.clone(),null,{solid:!0});if(t.direction.y<-1e-4){const c=-t.origin.y/t.direction.y;r(c,t.origin.clone().addScaledVector(t.direction,c),null,{solid:!0})}const a=new wn;for(const c of this.remotes.values())if(c.alive&&c.mode===0&&(a.min.set(c.pos.x-.38,c.pos.y,c.pos.z-.38),a.max.set(c.pos.x+.38,c.pos.y+1.5,c.pos.z+.38),t.intersectBox(a,o)&&r(o.distanceTo(t.origin),o.clone(),"p"+c.id),a.min.set(c.pos.x-.2,c.pos.y+1.5,c.pos.z-.2),a.max.set(c.pos.x+.2,c.pos.y+1.9,c.pos.z+.2),t.intersectBox(a,o)&&r(o.distanceTo(t.origin),o.clone(),"p"+c.id,{hs:1})),c.car&&!(c.car.flags&Fs)){const l=Ir(t,c.car.model,c.car.def,e);l&&r(l.d,l.p,"v"+c.id)}for(const c of this.police.values()){const l=Ir(t,c.model,sa,e);l&&r(l.d,l.p,"c"+c.id)}for(const c of this.traffic.values()){const l=Ir(t,c.model,c.def,e);l&&r(l.d,l.p,"t"+c.id)}for(const c of this.peds.values())c.state===2||!c.ch.root.visible||(a.min.set(c.pos.x-.35,c.pos.y,c.pos.z-.35),a.max.set(c.pos.x+.35,c.pos.y+1.85,c.pos.z+.35),t.intersectBox(a,o)&&r(o.distanceTo(t.origin),o.clone(),"n"+c.id));if(this.car&&!this.driving&&!this.car.dead){const c=Ir(t,this.car.model,this.car.def,e);c&&r(c.d,c.p,"own")}return i}muzzlePos(){var e;const t=new L;if(this.driving||this.passengerOf){const n=this.driving?this.car:(e=this.remotes.get(this.passengerOf))==null?void 0:e.car;if(n)return t.copy(n.pos).add(new L(0,1.5,0)).addScaledVector(this.camDir,1.6)}return this.ch.root.updateMatrixWorld(!0),this.ch.muzzleWorld(t)}fire(){const t=se[this.weapon];if(this.reloadT>0||this.fireCd>0||t.secret&&!this.superOn)return;if(t.melee){!this.driving&&!this.passengerOf&&this.punch(t);return}if(t.mag&&this.ammo[this.weapon]<=0){this.startReload();return}t.mag&&this.ammo[this.weapon]--,this.fireCd=t.rate;let e=this.muzzlePos();t.beam&&!this.driving&&!this.passengerOf&&(this.ch.root.updateMatrixWorld(!0),e=this.ch.eyesWorld(new L));const n=this.camera.position.clone(),i=this.driving||this.passengerOf?this.camDist*.7:Math.max(0,this.camDist-.6),r=new Map;let o=null;const a=(this.aiming?.5:1.2)*cd(this.up);this.lastHitPoint=null;for(let l=0;l<t.pellets;l++){const h=this.camDir.clone();if(t.spread){const m=new L().crossVectors(h,px).normalize(),_=new L().crossVectors(m,h),g=Math.random()*Math.PI*2,d=Math.sqrt(Math.random())*t.spread*a;h.addScaledVector(m,Math.cos(g)*d).addScaledVector(_,Math.sin(g)*d).normalize()}const u=new ni(n,h),f=this.raycast(u,t.range+this.camDist,i),p=f?f.p:n.clone().addScaledVector(h,t.range);if(o||(o=p),t.projectile)break;if(t.beam?this.fx.beam(e,p):l<4&&this.fx.tracer(e,p),f){if(this.fx.impact(f.p,t.beam?"#ff3020":f.target&&f.target[0]==="p"?"#ff4d4d":"#d8d8d8"),f.target&&f.target!=="own"&&!this.lastHitPoint&&(this.lastHitPoint={p:f.p.clone(),hs:!!f.hs}),f.target==="own")this.car.damage(t.dmg);else if(f.target){const m=r.get(f.target)||[f.target,0,0];m[1]++,f.hs&&(m[2]=1),r.set(f.target,m)}}}const c={t:"f",w:this.weapon,o:[pt(e.x),pt(e.y),pt(e.z)],e:[pt(o.x),pt(o.y),pt(o.z)]};r.size&&(c.h=[...r.values()]),this.net.send(c),t.projectile&&this.spawnRocket(e,o.clone().sub(e).normalize(),!0,t.range),this.audio.shot(this.weapon),t.beam||(this.camPitch+=t.id==="sniper"?.04:t.id==="shotgun"?.05:t.id==="rocket"?.06:.012,this.camYaw+=(Math.random()-.5)*.01),t.mag&&this.ammo[this.weapon]<=0&&this.startReload()}punch(t){this.fireCd=t.rate*(this.superOn?.8:1),this.yaw=this.camYaw,this.ch.punch();const e=Math.sin(this.yaw),n=Math.cos(this.yaw),i=t.range+(this.superOn?.8:0);let r=null;const o=(h,u,f,p,m=0)=>{const _=u-this.pos.x,g=p-this.pos.z,d=Math.hypot(_,g),M=d-m;M>i||Math.abs(f-this.pos.y)>2.5||d>.3&&(_*e+g*n)/d<.45&&M>.6||(!r||M<r.reach)&&(r={id:h,reach:M,p:new L(u,f+1.2,p)})};for(const h of this.remotes.values())h.alive&&h.mode===0&&o("p"+h.id,h.pos.x,h.pos.y,h.pos.z,.35),h.car&&!(h.car.flags&Fs)&&o("v"+h.id,h.car.pos.x,h.car.pos.y,h.car.pos.z,h.car.def.wid/2+.2);for(const h of this.peds.values())h.state!==2&&h.ch.root.visible&&o("n"+h.id,h.pos.x,h.pos.y,h.pos.z,.35);for(const h of this.traffic.values())o("t"+h.id,h.pos.x,0,h.pos.z,h.def.wid/2+.2);for(const h of this.police.values())o("c"+h.id,h.pos.x,0,h.pos.z,sa.wid/2+.2);this.car&&!this.car.dead&&o("own",this.car.pos.x,this.car.pos.y,this.car.pos.z,this.car.def.wid/2+.2);const a=this.pos.clone().setY(this.pos.y+1.3),c=r?r.p:a.clone().add(new L(e*i,0,n*i)),l={t:"f",w:this.weapon,o:[pt(a.x),pt(a.y),pt(a.z)],e:[pt(c.x),pt(c.y),pt(c.z)]};this.lastHitPoint=null,r&&(r.id==="own"?(this.car.damage(t.dmg*(this.superOn?Su:1)),this.superOn&&(this.car.vel.x+=e*25,this.car.vel.y+=n*25)):(l.h=[[r.id,1,0]],this.lastHitPoint={p:r.p.clone(),hs:!1}),this.fx.impact(r.p,this.superOn?"#ffd60a":"#f1c27d"),this.superOn&&(this.camShake=Math.max(this.camShake,.35),this.fx.smoke(r.p))),this.net.send(l),this.audio.punch(null,!!r,this.superOn)}startReload(){const t=se[this.weapon];t.mag&&(this.reloadT>0||this.ammo[this.weapon]>=t.mag||(this.reloadT=t.reload*ud(this.up),this.reloadW=this.weapon,this.audio.reload()))}spawnRocket(t,e,n,i){const r=new Ce,o=new It(new un(.08,.08,.7,6),new Mn({color:"#556b2f"}));o.rotation.x=Math.PI/2,r.add(o),r.position.copy(t),r.lookAt(t.clone().add(e)),this.scene.add(r),this.rockets.push({g:r,pos:t.clone(),dir:e.clone(),mine:n,dist:0,range:i,smokeT:0})}updateRockets(t){const e=se[ti.rocket].speed;for(let n=this.rockets.length-1;n>=0;n--){const i=this.rockets[n],r=e*t,o=new ni(i.pos.clone(),i.dir);let a=null;if(i.mine){const c=this.raycast(o,r+.5,.3);c&&(a=c.p)}else i.dist+r>=i.range&&(a=i.pos.clone().addScaledVector(i.dir,i.range-i.dist));i.pos.addScaledVector(i.dir,r),i.dist+=r,i.g.position.copy(i.pos),i.smokeT-=t,i.smokeT<=0&&(i.smokeT=.03,this.fx.smoke(i.pos)),!a&&i.dist>i.range&&(a=i.pos.clone()),a&&(this.scene.remove(i.g),this.rockets.splice(n,1),i.mine&&(this.net.send({t:"ex",p:[pt(a.x),pt(a.y),pt(a.z)],k:"r"}),this.explosionAt(a,"r")))}}explosionAt(t,e,n=!1){this.fx.explosion(t,e==="r"?1:1.3),this.audio.explosion(t);const i=e==="r"?8:7,o=(this.driving&&this.car?this.car.pos:this.pos).distanceTo(t);if(this.camShake=Math.max(this.camShake,Me(1.2-o/40,0,1)),this.car&&!n){const a=this.car.pos.distanceTo(t);if(a<i*1.3){this.car.damage((e==="r"?900:500)*(1-a/(i*1.3)));const c=new Ft(this.car.pos.x-t.x,this.car.pos.z-t.z).normalize().multiplyScalar(10*(1-a/(i*1.3)));this.car.vel.add(c)}}}frame(t){if(!this.running)return;this.raf=requestAnimationFrame(n=>this.frame(n));const e=Math.min(.05,(t-this.last)/1e3);this.last=t,this.update(e,t/1e3),this.renderer.render(this.scene,this.camera)}update(t,e){const n=this.input,i=n.locked&&!this.menuOpen();if(this.wheelOpen)this.hud.wheelMouse(n.mouse.dx,n.mouse.dy);else if(i){const f=.0022*(this.aiming?1/Math.max(1,se[this.weapon].zoom*.7):1);this.camYaw-=n.mouse.dx*f,this.camPitch=Me(this.camPitch-n.mouse.dy*f,-1.2,1.1),(n.mouse.dx||n.mouse.dy)&&(this.lastCamInput=e)}if(i&&!this.wheelOpen){for(let f=0;f<se.length;f++)n.hit("Digit"+(f+1),"Numpad"+(f+1))&&this.selectWeapon(f);if(n.mouse.wheel){const f=se.map((m,_)=>_).filter(m=>!se[m].secret||this.superOn),p=f.indexOf(this.weapon);this.selectWeapon(f[((p<0?0:p)+n.mouse.wheel+f.length)%f.length])}this.superOn&&n.hit("v")&&!this.driving&&!this.passengerOf&&this.alive&&(this.flying=!this.flying,this.flying&&(this.flyVel.set(0,6,0),this.audio.whoosh(.6))),n.hit("r")&&this.startReload()}this.fireCd=Math.max(0,this.fireCd-t),this.reloadT>0&&(this.reloadW!==this.weapon?this.reloadT=0:(this.reloadT-=t,this.reloadT<=0&&(this.reloadT=0,this.ammo[this.weapon]=se[this.weapon].mag)));let r=null;const o=i&&(n.hit("e")||n.hit("f")),a=i&&n.hit("f");let c=null;if(this.passengerOf){const f=this.remotes.get(this.passengerOf);!f||!f.car||f.mode!==1||!f.alive||!this.alive?this.exitPassenger():c=f.car}if(this.justExited=!1,this.alive){if(this.driving&&this.car)this.updateDriving(t,i,e);else if(c){const m=c;this.pos.set(m.pos.x-Math.cos(m.yaw)*.45,m.pos.y+.3,m.pos.z+Math.sin(m.yaw)*.45),o&&this.exitPassenger()}else this.flying?this.updateFlying(t,i):this.updateOnFoot(t,i);if(!this.driving&&!this.passengerOf&&!this.justExited&&!this.flying){const m=this.findInteraction();m&&(r=m.prompt,o&&(!m.fOnly||a)&&m.act())}const f=se[this.weapon];if(this.aiming=i&&n.mouse.right&&!this.wheelOpen,this.updateAimAssist(t,i&&!this.wheelOpen&&(this.aiming||rl(this.up)>=5&&n.mouse.left)),i&&!this.wheelOpen&&(f.auto?n.mouse.left:n.mouse.leftPressed)&&this.fire(),!this.driving)for(const m of this.pickups)m.active&&Math.hypot(m.x-this.pos.x,m.z-this.pos.z)<xu&&(this.pickTimes[m.id]||0)<e-1&&(this.pickTimes[m.id]=e,this.net.send({t:"pick",id:m.id}))}else this.aiming=!1;if(this.car&&!this.driving&&this.car.update(t,{throttle:0,brake:0,steer:0,handbrake:1},this.map,this.carObstacles()),this.car&&this.car.hp<this.car.def.hp*.35&&(this.car.smokeT-=t,this.car.smokeT<=0)){this.car.smokeT=this.car.dead?.1:.15;const f=this.car.pos.clone().add(new L(Math.sin(this.car.yaw)*this.car.def.len*.35,1,Math.cos(this.car.yaw)*this.car.def.len*.35));this.fx.smoke(f,this.car.dead||this.car.hp<this.car.def.hp*.15),this.car.hp<this.car.def.hp*.15&&!this.car.dead&&(this.fx.flame(f),this.car.damage(t*25))}const l=this.driving&&this.car||this.passengerOf,h=this.driving&&this.car&&this.car.def.bike;this.ch.root.visible=!l||h,this.ch.setWeapon(l?-1:this.weapon),h?ff(this.ch,this.car.model):l||(this.ch.root.position.copy(this.pos),this.ch.root.rotation.y=this.yaw,this.ch.animate(this.alive?this.anim:4,t,0,this.aiming||this.fireCd>0&&this.alive,this.camPitch));const u=performance.now()+(this.offset||0)-Zf;for(const f of this.remotes.values())f.update(u,t,e);for(const f of this.police.values())f.update(u,t,e);for(const f of this.traffic.values())f.update(u,t,e);for(const f of this.peds.values())f.update(u,t,this.camera.position,this.Q.pedDist);this.updateSkids(t),this.updateRockets(t),this.fx.update(t);for(const f of this.pickups)f.active&&(f.mesh.rotation.y+=t*2,f.mesh.position.y=ae+.9+Math.sin(e*3+f.id)*.15);for(const f of this.heists){!f.ready&&performance.now()>f.readyAt&&(f.ready=!0);const p=f.mesh.userData,m=f.active?"#ff3b3b":f.ready?"#ffd166":"#666666";p.ring.material.color.set(m),p.beam.material.color.set(m),p.icon.material.opacity=f.ready||f.active?1:.3,p.beam.visible=f.ready||f.active,p.icon.rotation.y=e*1.5,p.beam.scale.set(f.active?4:1,1,f.active?4:1),p.ring.scale.setScalar(f.active?4:1)}for(const f of this.display){let p=this.car&&Math.hypot(this.car.pos.x-f.x,this.car.pos.z-f.z)<3;for(const m of this.remotes.values())m.car&&Math.hypot(m.car.pos.x-f.x,m.car.pos.z-f.z)<3&&(p=!0);f.model.visible=!p}this.updateCamera(t,e),this.updateAudio(t),this.updateHud(r,e),this.sendT-=t,this.sendT<=0&&(this.sendT=1/mc,this.sendState()),n.endFrame()}updateOnFoot(t,e){const n=this.input,i=e?n.fwd:0,r=e?n.side:0,o=e&&n.down("ShiftLeft","ShiftRight")&&!this.aiming,a=(this.aiming?3.2:o?8.2:4.8)*sl(this.up)*(this.superOn&&!this.aiming?2.2:1),c=Math.sin(this.camYaw),l=Math.cos(this.camYaw),h=-Math.cos(this.camYaw),u=Math.sin(this.camYaw);let f=c*i+h*r,p=l*i+u*r;const m=Math.hypot(f,p);if(m>0&&(f/=m,p/=m),this.pos.x+=f*a*t,this.pos.z+=p*a*t,this.kbVel.lengthSq()>.01&&(this.pos.addScaledVector(this.kbVel,t),this.kbVel.multiplyScalar(Math.exp(-(this.onGround?5:1.5)*t))),this.aiming||this.fireCd>0)this.yaw=this.camYaw;else if(m>0){let v=Math.atan2(f,p)-this.yaw;for(;v>Math.PI;)v-=Math.PI*2;for(;v<-Math.PI;)v+=Math.PI*2;this.yaw+=v*Math.min(1,t*12)}const g=this.surfaceY(this.pos.x,this.pos.z,this.pos.y);e&&n.hit("Space")&&this.onGround&&(this.vy=this.superOn?18:6.5*Math.sqrt(sl(this.up)),this.onGround=!1),this.vy-=20*t,this.pos.y+=this.vy*t,this.pos.y<=g?(this.pos.y=g,this.vy=0,this.onGround=!0):this.pos.y-g>.05&&this.vy!==0&&(this.onGround=!1);const d={x:this.pos.x,z:this.pos.z};Jn(this.map,d,.42,this.pos.y);for(const M of this.carObstacles(!0)){const v=d.x-M.x,x=d.z-M.z,A=Math.hypot(v,x),E=M.r+.42;A<E&&A>.001&&(d.x+=v/A*(E-A),d.z+=x/A*(E-A))}this.pos.x=d.x,this.pos.z=d.z,this.anim=this.onGround?m>0?o||this.superOn?2:1:0:3}surfaceY(t,e,n){let i=Br(this.map,t,e);for(const r of this.map.obstacles)if(t>r.x0&&t<r.x1&&e>r.z0&&e<r.z1){const o=r.h+ae;o<=n+.6&&o>i&&(i=o)}return i}updateFlying(t,e){const n=this.input,i=e?n.fwd:0,r=e?n.side:0,o=e?(n.down("Space")?1:0)-(n.down("KeyC")?1:0):0,a=e&&n.down("ShiftLeft","ShiftRight"),c=new L(-Math.cos(this.camYaw),0,Math.sin(this.camYaw)),l=new L().addScaledVector(this.camDir,i).addScaledVector(c,r);l.y+=o,l.lengthSq()>1&&l.normalize(),l.multiplyScalar(a?65:22),this.flyVel.lerp(l,Math.min(1,t*(a?2:3.5))),this.flyVel.addScaledVector(this.kbVel,1),this.kbVel.set(0,0,0),this.pos.addScaledVector(this.flyVel,t);const h={x:this.pos.x,z:this.pos.z};Jn(this.map,h,.5,this.pos.y),this.pos.x=Me(h.x,-ge-90,ge+90),this.pos.z=Me(h.z,-ge-90,ge+90);const u=this.surfaceY(this.pos.x,this.pos.z,this.pos.y);if(this.pos.y<u){if(this.pos.y=u,this.flyVel.y<-3&&o<0){this.flying=!1,this.onGround=!0,this.vy=0,this.anim=0;return}this.flyVel.y=Math.max(0,this.flyVel.y)}this.pos.y>180&&(this.pos.y=180,this.flyVel.y=Math.min(0,this.flyVel.y)),this.vy=0,this.onGround=!1;const f=Math.hypot(this.flyVel.x,this.flyVel.z);if(this.aiming||this.fireCd>0)this.yaw=this.camYaw;else if(f>2){let m=Math.atan2(this.flyVel.x,this.flyVel.z)-this.yaw;for(;m>Math.PI;)m-=Math.PI*2;for(;m<-Math.PI;)m+=Math.PI*2;this.yaw+=m*Math.min(1,t*8)}this.anim=f>6&&!this.aiming?5:6,this.flySpeed=this.flyVel.length()}updateDriving(t,e,n){const i=this.input,r=this.car,o=e?{throttle:i.down("KeyW","ArrowUp")?1:0,brake:i.down("KeyS","ArrowDown")?1:0,steer:(i.down("KeyA","ArrowLeft")?1:0)-(i.down("KeyD","ArrowRight")?1:0),handbrake:i.down("Space")?1:0}:{throttle:0,brake:0,steer:0,handbrake:0};if(r.horn=e&&i.down("KeyH"),e&&i.hit("g")&&r.def.siren&&(r.siren=!r.siren),r.update(t,o,this.map,this.carObstacles(),(a,c)=>{a>5&&this.audio.crash(a/10),a>8&&(this.camShake=Math.max(this.camShake,Math.min(.6,a/40))),c&&c.pid&&Math.abs(r.speed)>7&&(this.ramTimes[c.pid]||0)<n-1&&(this.ramTimes[c.pid]=n,this.net.send({t:"ram",id:c.pid,s:pt(Math.max(Math.abs(r.speed),a))}))}),Math.abs(r.speed)>6){for(const a of this.peds.values())if(a.state!==2)for(const c of r.circles())Math.hypot(c.x-a.pos.x,c.z-a.pos.z)<c.r+.5&&(this.ramTimes["n"+a.id]||0)<n-1&&(this.ramTimes["n"+a.id]=n,this.net.send({t:"rampd",id:a.id,s:pt(Math.abs(r.speed))}))}if(Math.abs(r.speed)>7){for(const a of this.remotes.values())if(!(!a.alive||a.mode!==0))for(const c of r.circles())Math.hypot(c.x-a.pos.x,c.z-a.pos.z)<c.r+.5&&(this.ramTimes[a.id]||0)<n-1&&(this.ramTimes[a.id]=n,this.net.send({t:"ram",id:a.id,s:pt(Math.abs(r.speed))}))}this.pos.copy(r.pos),this.yaw=r.yaw,e&&(i.hit("e")||i.hit("f"))&&this.exitCar()}carObstacles(t=!1){const e=[];for(const n of this.remotes.values()){if(n.car)for(const i of Dr(n.car.pos,n.car.yaw,n.car.def))e.push({...i,pid:n.id});!t&&n.alive&&n.mode===0&&e.push({x:n.pos.x,z:n.pos.z,r:.4,soft:!0})}for(const n of this.police.values())for(const i of Dr(n.pos,n.yaw,sa))e.push(i);for(const n of this.traffic.values())for(const i of Dr(n.pos,n.yaw,n.def))e.push(i);for(const n of this.display)if(n.model.visible)for(const i of Dr(n.model.position,n.yaw,n.def))e.push(i);if(t&&this.car)for(const n of this.car.circles())e.push(n);return e}findInteraction(){const t=this.pos,e="<kbd>E</kbd>";if(this.car&&!this.car.dead&&this.car.pos.distanceTo(t)<Math.max(3.2,this.car.def.len/2+1.2))return{prompt:`${e} Monter dans ${this.car.def.name}`,act:()=>this.enterCar()};for(const n of this.remotes.values())if(n.car&&n.mode===1&&!(n.car.flags&Fs)&&n.car.pos.distanceTo(t)<n.car.def.len/2+1.5)return{prompt:`<kbd>F</kbd> Monter en passager avec ${n.name}`,fOnly:!0,act:()=>this.enterPassenger(n)};for(const n of this.traffic.values())if(n.pos.distanceTo(t)<n.def.len/2+1.6)return{prompt:`${e} Voler ${n.def.name} (${n.def.cls})`,act:()=>this.net.send({t:"jack",id:n.id})};for(const n of this.display)if(n.model.visible&&Math.hypot(n.x-t.x,n.z-t.z)<n.def.len/2+1.4)return{prompt:`${e} Prendre ${n.def.name} (${n.def.cls})`,act:()=>this.spawnVehicle(n.v,n.color,{x:n.x,z:n.z,yaw:n.yaw})};for(const n of this.heists)if(Math.hypot(n.x-t.x,n.z-t.z)<vu)return n.active?{prompt:"Braquage en cours — restez dans la zone",act:()=>{}}:n.ready?{prompt:`${e} Braquer ${n.name} — ${n.reward.toLocaleString("fr-FR")} $ · ${"★".repeat(n.wanted)}`,act:()=>this.net.send({t:"heist",id:n.id})}:{prompt:`${n.name} : fermé pour l'instant (${Math.ceil((n.readyAt-performance.now())/1e3)} s)`,act:()=>{}};return null}updateCamera(t,e){var g;const n=this.camera,i=se[this.weapon],r=this.driving&&this.car||this.passengerOf,o=this.aiming&&i.scope&&this.alive;let a,c,l=0;if(r){const d=this.driving?this.car:(g=this.remotes.get(this.passengerOf))==null?void 0:g.car;if(!d)return;if(e-this.lastCamInput>1.2&&Math.abs(d.speed)>3){let v=(d.speed<-3?d.yaw+Math.PI:d.yaw)-this.camYaw;for(;v>Math.PI;)v-=Math.PI*2;for(;v<-Math.PI;)v+=Math.PI*2;this.camYaw+=v*Math.min(1,t*2.5),this.camPitch+=(-.18-this.camPitch)*Math.min(1,t*2)}a=d.pos.clone().add(new L(0,d.def.hei+.6,0)),c=d.def.len+3.2,this.aiming&&(c*=.7,l=.8)}else a=this.pos.clone().add(new L(0,this.alive?1.62:.6,0)),c=this.aiming?2.5:3.9,l=this.aiming?1:.55,o&&(c=0,l=0);this.camDist+=(c-this.camDist)*Math.min(1,t*10);const h=new L(Math.sin(this.camYaw)*Math.cos(this.camPitch),Math.sin(this.camPitch),Math.cos(this.camYaw)*Math.cos(this.camPitch));this.camDir=h;const u=new L(-Math.cos(this.camYaw),0,Math.sin(this.camYaw)),f=a.clone().addScaledVector(u,l);let p=this.camDist;if(p>.1){const d=h.clone().negate(),M=new ni(f,d),v=new L;for(const x of this.boxes)if(M.intersectBox(x,v)){const A=v.distanceTo(f);A<p&&(p=Math.max(.2,A-.3))}}n.position.copy(f).addScaledVector(h,-p),n.position.y<.3&&(n.position.y=.3),this.camShake>0&&(n.position.x+=(Math.random()-.5)*this.camShake*.6,n.position.y+=(Math.random()-.5)*this.camShake*.6,this.camShake=Math.max(0,this.camShake-t*2)),n.lookAt(n.position.clone().add(h));let m=70;this.aiming&&(m=70/i.zoom),r&&this.driving&&(m+=Math.min(14,Math.abs(this.car.speed)*.22)),Math.abs(n.fov-m)>.1&&(n.fov+=(m-n.fov)*Math.min(1,t*12),n.updateProjectionMatrix()),this.ch.root.visible=this.ch.root.visible&&!o;const _=performance.now()+(this.offset!=null?this.offset:Date.now()-performance.now());this.night=tx(this.world,this.scene,(_/fx+.35)%1,a);for(const d of dx())d.emissiveIntensity=.8+this.night*2.5;this.updateHeadlight(),this.audio.setListener(n.position.x,n.position.y,n.position.z)}updateAudio(t){if(!this.audio.ok)return;this.flying&&this.alive?(this.windS||(this.windS=this.audio.wind()),this.windS&&this.windS.set(Math.min(.35,.05+(this.flySpeed||0)/200),this.flySpeed||0)):this.windS&&(this.windS.stop(),this.windS=null);const e=this.car;this.driving&&e&&!e.dead?(this.engine||(this.engine=this.audio.engine()),this.engine&&this.engine.set(e.rpm,.22,e.type===3?1:e.def.bike?2:0)):this.engine&&(this.engine.stop(),this.engine=null),e&&e.horn?(this.hornS||(this.hornS=this.audio.horn()),this.hornS&&this.hornS.set(.28)):this.hornS&&(this.hornS.stop(),this.hornS=null),e&&e.siren&&!e.dead?(this.sirenS||(this.sirenS=this.audio.siren()),this.sirenS&&this.sirenS.set(.18)):this.sirenS&&(this.sirenS.stop(),this.sirenS=null);let n=0;for(const i of this.police.values())n=Math.max(n,this.audio.distGain(i.pos,15,260));if(n>.01?(this.policeSiren||(this.policeSiren=this.audio.siren()),this.policeSiren&&this.policeSiren.set(n*.22)):this.policeSiren&&(this.policeSiren.stop(),this.policeSiren=null),this.alarmT-=t,this.alarmT<=0){this.alarmT=.7;for(const i of this.heists)i.active&&this.audio.alarm(new L(i.x,2,i.z))}}updateHud(t,e){const n=this.hud,i=se[this.weapon];n.setPrompt(this.alive&&!this.menuOpen()?t:null),n.setWeapon(this.weapon,this.ammo[this.weapon],this.reloadT>0),n.setVehicle(this.driving?this.car:null),n.setCrosshair(this.alive&&(!this.driving||this.aiming||!0),this.aiming&&i.scope);let r=!1;for(const a of this.police.values())a.pos.distanceTo(this.pos)<85&&(r=!0);n.setWanted(this.wanted,this.wanted>0&&!r);let o=null;for(const a of this.heists)a.active&&Math.hypot(a.x-this.pos.x,a.z-this.pos.z)<40&&(o=a);if(n.setHeist(o?o.name:null,o?o.progress:null),(e*10|0)!==this.mmT){this.mmT=e*10|0;const a=[];for(const l of this.remotes.values()){const h=l.mode===1&&l.car?l.car.pos:l.pos;a.push({x:h.x,z:h.z,color:l.color})}const c=this.driving&&this.car?this.car.yaw:this.yaw;n.arrowRot=-(c-this.camYaw),n.mmExtra=[...this.traffic.values()].map(l=>l.pos),n.minimap(this.map,this.pos,this.camYaw,a,[...this.police.values()].map(l=>l.pos),this.heists,this.pickups)}}updateAimAssist(t,e){const n=rl(this.up);if(!e||n<2||!this.alive){this.assistTarget=null,this.hud.aimTarget(null);return}const i=[0,0,.06,.09,.12,.17][n],r=se[this.weapon].range,o=this.camera.position;let a=null,c=i;const l=[];for(const g of this.remotes.values())g.alive&&g.mode===0&&l.push(g.pos.clone().setY(g.pos.y+1.25));for(const g of this.police.values())l.push(g.pos.clone().setY(1.1));for(const g of this.peds.values())g.state!==2&&g.ch.root.visible&&l.push(g.pos.clone().setY(g.pos.y+1.2));const h=new L;for(const g of l){h.copy(g).sub(o);const d=h.length();if(d>r||d<1)continue;h.divideScalar(d);const M=h.angleTo(this.camDir);if(M<c){const v=this.raycast(new ni(o.clone(),h.clone()),d+1,Math.max(0,this.camDist-.6));if(v&&v.solid&&v.d<d-1)continue;c=M,a=g}}if(this.assistTarget=a,!a){this.hud.aimTarget(null);return}h.copy(a).sub(o).normalize();const u=Math.atan2(h.x,h.z),f=Math.asin(Me(h.y,-1,1)),p=n>=5?1:Math.min(1,t*(2+n*1.5));let m=u-this.camYaw;for(;m>Math.PI;)m-=Math.PI*2;for(;m<-Math.PI;)m+=Math.PI*2;this.camYaw+=m*p,this.camPitch+=(f-this.camPitch)*p;const _=a.clone().project(this.camera);this.hud.aimTarget((_.x+1)/2*innerWidth,(1-_.y)/2*innerHeight,n>=5)}updateSkids(t){const e=this.car,n=e&&this.driving&&!e.dead&&e.slip>2.6&&Math.abs(e.speed)>5&&!e.def.bike;if(this.audio.ok&&(n?(this.screech||(this.screech=this.audio.screech()),this.screech&&this.screech.set(Math.min(.25,(e.slip-2)*.05))):this.screech&&(this.screech.stop(),this.screech=null)),this.skidT-=t,n&&this.skidT<=0){this.skidT=.03,this.skidGeo||(this.skidGeo=new an(.3,.9),this.skidGeo.rotateX(-Math.PI/2),this.skidMat=new en({color:"#111",transparent:!0,opacity:.45,depthWrite:!1}));const i=Math.cos(e.yaw),r=-Math.sin(e.yaw),o=-Math.sin(e.yaw)*e.def.len*.32,a=-Math.cos(e.yaw)*e.def.len*.32;for(const c of[-1,1]){let l=this.skids.length>=240?this.skids.shift():new It(this.skidGeo,this.skidMat);l.position.set(e.pos.x+o+i*c*(e.def.wid/2-.25),e.pos.y+.02,e.pos.z+a+r*c*(e.def.wid/2-.25)),l.rotation.y=e.yaw,l.parent||this.scene.add(l),this.skids.push(l),Math.random()<.3&&this.fx.smoke(l.position.clone().setY(l.position.y+.3))}}}updateHeadlight(){const t=this.driving&&this.car&&!this.car.dead&&this.night>.35;if(t&&!this.headlight&&(this.headlight=new Xv("#fff3d0",0,70,.55,.5,1.2),this.headTarget=new pe,this.scene.add(this.headlight,this.headTarget),this.headlight.target=this.headTarget),!this.headlight||(this.headlight.visible=!!t,!t))return;const e=this.car,n=Math.sin(e.yaw),i=Math.cos(e.yaw);this.headlight.intensity=60*this.night,this.headlight.position.set(e.pos.x+n*e.def.len*.5,e.pos.y+1,e.pos.z+i*e.def.len*.5),this.headTarget.position.set(e.pos.x+n*20,0,e.pos.z+i*20)}sendState(){const t=this.pos,e=this.driving&&this.car?1:this.passengerOf?2:0,n=this.anim&7|(this.aiming||this.fireCd>0?8:0)|(this.superOn?16:0),i={t:"u",p:[pt(t.x),pt(t.y),pt(t.z),pt(this.yaw),pt(this.camPitch),n,this.weapon,e]},r=this.car;if(r){const o=(r.occupied?yu:0)|(r.horn?Mu:0)|(r.siren?pa:0)|(r.dead?Fs:0);i.c=[r.type,r.colorIdx|0,pt(r.pos.x),pt(r.pos.y),pt(r.pos.z),pt(r.yaw),pt(r.speed),Math.round(r.hp),o]}this.passengerOf&&(i.pass=this.passengerOf),this.net.send(i)}dispose(){this.running=!1,this.unsubs.forEach(t=>t()),cancelAnimationFrame(this.raf),this.input.unlock();for(const t of this.remotes.values())t.dispose();this.screech&&this.screech.stop(),[this.engine,this.hornS,this.sirenS,this.policeSiren,this.windS].forEach(t=>t&&t.stop()),this.renderer.dispose(),this.renderer.domElement.remove(),this.hud.show(!1)}}class gx{constructor(){this.ctx=null,this.master=null,this.listener={x:0,y:0,z:0}}init(){if(this.ctx){this.ctx.state==="suspended"&&this.ctx.resume();return}const t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.ctx=new t,this.master=this.ctx.createGain(),this.master.gain.value=.55;const e=this.ctx.createDynamicsCompressor();this.master.connect(e),e.connect(this.ctx.destination);const n=this.ctx.sampleRate*2;this.noise=this.ctx.createBuffer(1,n,this.ctx.sampleRate);const i=this.noise.getChannelData(0);for(let r=0;r<n;r++)i[r]=Math.random()*2-1;this.startAmbience()}get ok(){return!!this.ctx}setListener(t,e,n){this.listener.x=t,this.listener.y=e,this.listener.z=n}distGain(t,e=12,n=220){if(!t)return 1;const i=Math.hypot(t.x-this.listener.x,t.y-this.listener.y,t.z-this.listener.z);return i>n?0:Math.min(1,e/Math.max(e,i))*(1-i/n)}noiseSrc(){const t=this.ctx.createBufferSource();return t.buffer=this.noise,t.loop=!0,t}startAmbience(){const t=this.ctx,e=this.noiseSrc(),n=t.createBiquadFilter();n.type="lowpass",n.frequency.value=220;const i=t.createGain();i.gain.value=.05,e.connect(n),n.connect(i),i.connect(this.master),e.start();const r=this.noiseSrc(),o=t.createBiquadFilter();o.type="bandpass",o.frequency.value=600,o.Q.value=.6;const a=t.createGain();a.gain.value=.012;const c=t.createOscillator();c.frequency.value=.07;const l=t.createGain();l.gain.value=.01,c.connect(l),l.connect(a.gain),c.start(),r.connect(o),o.connect(a),a.connect(this.master),r.start();const h=()=>{if(!this.ctx)return;const u=t.currentTime;for(let f=0;f<3;f++){const p=t.createOscillator(),m=t.createGain(),_=2400+Math.random()*1500;p.frequency.setValueAtTime(_,u+f*.14),p.frequency.exponentialRampToValueAtTime(_*1.4,u+f*.14+.08),m.gain.setValueAtTime(0,u+f*.14),m.gain.linearRampToValueAtTime(.025,u+f*.14+.02),m.gain.linearRampToValueAtTime(0,u+f*.14+.1),p.connect(m),m.connect(this.master),p.start(u+f*.14),p.stop(u+f*.14+.12)}setTimeout(h,4e3+Math.random()*9e3)};setTimeout(h,3e3)}shot(t,e=null){if(!this.ctx)return;const n=this.distGain(e,15,300);if(n<.01)return;const i=this.ctx,r=i.currentTime,o=[null,{f:1800,dur:.18,g:.5,low:140},{f:2400,dur:.1,g:.35,low:180},{f:1500,dur:.16,g:.5,low:110},{f:900,dur:.35,g:.7,low:70},{f:1200,dur:.5,g:.8,low:60},{f:500,dur:.6,g:.6,low:50}][t]||{f:1500,dur:.15,g:.4,low:120};if(t===0)return this.punch(e,!1);if(t===7)return this.laser(e);const a=this.noiseSrc(),c=i.createBiquadFilter();c.type="lowpass",c.frequency.setValueAtTime(o.f*3,r),c.frequency.exponentialRampToValueAtTime(o.f*.3,r+o.dur);const l=i.createGain();l.gain.setValueAtTime(o.g*n,r),l.gain.exponentialRampToValueAtTime(.001,r+o.dur),a.connect(c),c.connect(l),l.connect(this.master),a.start(r,Math.random()),a.stop(r+o.dur+.05);const h=i.createOscillator();h.type="sine",h.frequency.setValueAtTime(o.low*2,r),h.frequency.exponentialRampToValueAtTime(o.low*.5,r+o.dur);const u=i.createGain();u.gain.setValueAtTime(o.g*.8*n,r),u.gain.exponentialRampToValueAtTime(.001,r+o.dur),h.connect(u),u.connect(this.master),h.start(r),h.stop(r+o.dur+.05)}punch(t,e,n=!1){if(!this.ctx)return;const i=this.distGain(t,10,80);if(i<.01)return;const r=this.ctx,o=r.currentTime,a=this.noiseSrc(),c=r.createBiquadFilter();c.type="bandpass",c.frequency.setValueAtTime(900,o),c.frequency.exponentialRampToValueAtTime(300,o+.15);const l=r.createGain();if(l.gain.setValueAtTime(.25*i,o),l.gain.exponentialRampToValueAtTime(.001,o+.15),a.connect(c),c.connect(l),l.connect(this.master),a.start(o,Math.random()),a.stop(o+.2),e){const h=r.createOscillator();h.frequency.setValueAtTime(n?120:180,o),h.frequency.exponentialRampToValueAtTime(40,o+(n?.5:.15));const u=r.createGain();u.gain.setValueAtTime((n?1:.5)*i,o),u.gain.exponentialRampToValueAtTime(.001,o+(n?.6:.18)),h.connect(u),u.connect(this.master),h.start(o),h.stop(o+.7)}}laser(t){if(!this.ctx)return;const e=this.distGain(t,12,150)*.12;if(e<.005)return;const n=this.ctx,i=n.currentTime,r=n.createOscillator();r.type="sawtooth",r.frequency.setValueAtTime(1400+Math.random()*200,i),r.frequency.exponentialRampToValueAtTime(700,i+.08);const o=n.createGain();o.gain.setValueAtTime(e,i),o.gain.exponentialRampToValueAtTime(.001,i+.09),r.connect(o),o.connect(this.master),r.start(i),r.stop(i+.1)}whoosh(t=.2){if(!this.ctx)return;const e=this.ctx,n=e.currentTime,i=this.noiseSrc(),r=e.createBiquadFilter();r.type="bandpass",r.Q.value=1.5,r.frequency.setValueAtTime(300,n),r.frequency.exponentialRampToValueAtTime(1500,n+.4);const o=e.createGain();o.gain.setValueAtTime(.001,n),o.gain.exponentialRampToValueAtTime(t,n+.15),o.gain.exponentialRampToValueAtTime(.001,n+.6),i.connect(r),r.connect(o),o.connect(this.master),i.start(n,Math.random()),i.stop(n+.65)}wind(){if(!this.ctx)return null;const t=this.ctx,e=this.noiseSrc(),n=t.createBiquadFilter();n.type="lowpass",n.frequency.value=400;const i=t.createGain();return i.gain.value=0,e.connect(n),n.connect(i),i.connect(this.master),e.start(),{set(r,o){i.gain.setTargetAtTime(r,t.currentTime,.1),n.frequency.setTargetAtTime(300+o*25,t.currentTime,.1)},stop(){try{i.gain.setTargetAtTime(0,t.currentTime,.05),e.stop(t.currentTime+.3)}catch{}}}}explosion(t){if(!this.ctx)return;const e=this.distGain(t,25,500);if(e<.01)return;const n=this.ctx,i=n.currentTime,r=this.noiseSrc(),o=n.createBiquadFilter();o.type="lowpass",o.frequency.setValueAtTime(2e3,i),o.frequency.exponentialRampToValueAtTime(60,i+1.6);const a=n.createGain();a.gain.setValueAtTime(1.2*e,i),a.gain.exponentialRampToValueAtTime(.001,i+1.8),r.connect(o),o.connect(a),a.connect(this.master),r.start(i),r.stop(i+2);const c=n.createOscillator();c.frequency.setValueAtTime(90,i),c.frequency.exponentialRampToValueAtTime(25,i+1);const l=n.createGain();l.gain.setValueAtTime(1*e,i),l.gain.exponentialRampToValueAtTime(.001,i+1.1),c.connect(l),l.connect(this.master),c.start(i),c.stop(i+1.2)}blip(t=880,e=.08,n="square",i=.12){if(!this.ctx)return;const r=this.ctx,o=r.currentTime,a=r.createOscillator();a.type=n,a.frequency.value=t;const c=r.createGain();c.gain.setValueAtTime(i,o),c.gain.exponentialRampToValueAtTime(.001,o+e),a.connect(c),c.connect(this.master),a.start(o),a.stop(o+e+.02)}pickup(){this.blip(660,.08,"triangle",.2),setTimeout(()=>this.blip(990,.12,"triangle",.2),70)}hit(t){this.blip(t?520:1400,t?.2:.05,t?"sawtooth":"square",t?.15:.08)}hurt(){this.blip(140,.15,"sawtooth",.15)}click(){this.blip(300,.04,"square",.08)}reload(){this.blip(500,.05,"square",.08),setTimeout(()=>this.blip(700,.05,"square",.08),180)}cash(){[880,1100,1320,1760].forEach((t,e)=>setTimeout(()=>this.blip(t,.12,"triangle",.18),e*90))}crash(t=1){if(!this.ctx)return;const e=this.ctx,n=e.currentTime,i=this.noiseSrc(),r=e.createBiquadFilter();r.type="bandpass",r.frequency.value=400,r.Q.value=.8;const o=e.createGain();o.gain.setValueAtTime(Math.min(1,.3*t),n),o.gain.exponentialRampToValueAtTime(.001,n+.35),i.connect(r),r.connect(o),o.connect(this.master),i.start(n,Math.random()),i.stop(n+.4)}engine(){if(!this.ctx)return null;const t=this.ctx,e=t.createOscillator();e.type="sawtooth";const n=t.createOscillator();n.type="square";const i=t.createBiquadFilter();i.type="lowpass",i.frequency.value=500,i.Q.value=3;const r=t.createGain();r.gain.value=0;const o=t.createGain();return o.gain.value=.4,e.connect(i),n.connect(o),o.connect(i),i.connect(r),r.connect(this.master),e.start(),n.start(),{set(a,c,l=0){const h=t.currentTime,u=l===1?30:l===2?55:40;e.frequency.setTargetAtTime(u+a*110,h,.05),n.frequency.setTargetAtTime((u+a*110)*.5,h,.05),i.frequency.setTargetAtTime(300+a*1400,h,.05),r.gain.setTargetAtTime(c,h,.08)},stop(){try{r.gain.setTargetAtTime(0,t.currentTime,.05),e.stop(t.currentTime+.3),n.stop(t.currentTime+.3)}catch{}}}}screech(){if(!this.ctx)return null;const t=this.ctx,e=this.noiseSrc(),n=t.createBiquadFilter();n.type="bandpass",n.frequency.value=1900,n.Q.value=9;const i=t.createBiquadFilter();i.type="peaking",i.frequency.value=2600,i.gain.value=12;const r=t.createGain();return r.gain.value=0,e.connect(n),n.connect(i),i.connect(r),r.connect(this.master),e.start(),{set(o){r.gain.setTargetAtTime(o,t.currentTime,.05)},stop(){try{r.gain.setTargetAtTime(0,t.currentTime,.05),e.stop(t.currentTime+.3)}catch{}}}}siren(){if(!this.ctx)return null;const t=this.ctx,e=t.createOscillator();e.type="square";const n=t.createOscillator();n.frequency.value=.55,n.type="triangle";const i=t.createGain();i.gain.value=380,e.frequency.value=980,n.connect(i),i.connect(e.frequency);const r=t.createBiquadFilter();r.type="lowpass",r.frequency.value=2200;const o=t.createGain();return o.gain.value=0,e.connect(r),r.connect(o),o.connect(this.master),e.start(),n.start(),{set(a){o.gain.setTargetAtTime(a,t.currentTime,.1)},stop(){try{o.gain.setTargetAtTime(0,t.currentTime,.05),e.stop(t.currentTime+.3),n.stop(t.currentTime+.3)}catch{}}}}horn(){if(!this.ctx)return null;const t=this.ctx,e=t.createGain();e.gain.value=0;const n=t.createBiquadFilter();n.type="lowpass",n.frequency.value=1800;const i=[415,523].map(r=>{const o=t.createOscillator();return o.type="square",o.frequency.value=r,o.connect(n),o.start(),o});return n.connect(e),e.connect(this.master),{set(r){e.gain.setTargetAtTime(r,t.currentTime,.02)},stop(){try{e.gain.value=0,i.forEach(r=>r.stop())}catch{}}}}alarm(t){if(!this.ctx)return;const e=this.distGain(t,20,200)*.25;if(e<.01)return;const n=this.ctx,i=n.currentTime;for(let r=0;r<6;r++){const o=n.createOscillator();o.type="square",o.frequency.value=r%2?1300:1600;const a=n.createGain();a.gain.setValueAtTime(e,i+r*.08),a.gain.setValueAtTime(0,i+r*.08+.07),o.connect(a),a.connect(this.master),o.start(i+r*.08),o.stop(i+r*.08+.08)}}}const Dt=s=>document.getElementById(s),_x=s=>String(s).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),_e=new yd,Oc=new gx;let Se=null,be=null,Hs=[],Ei=localStorage.getItem("cl-color")||Kr[Math.random()*Kr.length|0];Dt("name").value=localStorage.getItem("cl-name")||"";function df(){Dt("colors").innerHTML=Kr.map(s=>`<div data-c="${s}" class="${s===Ei?"sel":""}" style="background:${s}"></div>`).join(""),Dt("colors").querySelectorAll("div").forEach(s=>s.onclick=()=>{Ei=s.dataset.c,localStorage.setItem("cl-color",Ei),df()})}df();Dt("gfx").value=localStorage.getItem("cl-gfx")||"high";Dt("gfx").onchange=()=>localStorage.setItem("cl-gfx",Dt("gfx").value);const pf=()=>{try{return JSON.parse(localStorage.getItem("cl-profile")||"null")}catch{return null}},ro=new URLSearchParams(location.search).get("room");ro&&(Dt("code").value=ro.toUpperCase().slice(0,5),Dt("btnJoin").textContent=`Rejoindre ${Dt("code").value}`);function Ri(s){for(const t of["menu","lobby","reconnect"])Dt(t).classList.toggle("hidden",t!==s)}function ai(s){Dt("menuErr").textContent=s}function mf(){const s=Dt("name").value.trim();return s?(localStorage.setItem("cl-name",s),s):(ai("Choisis un pseudo"),Dt("name").focus(),null)}function oo(s){Dt("btnCreate").disabled=Dt("btnJoin").disabled=s}Dt("btnCreate").onclick=async()=>{const s=mf();if(s){Oc.init(),oo(!0),ai("");try{await _e.connect({t:"create",name:s,color:Ei,profile:pf()})}catch{ai("Connexion impossible. Vérifie ta connexion internet et réessaie.")}oo(!1)}};Dt("btnJoin").onclick=async()=>{const s=mf();if(!s)return;const t=Dt("code").value.trim().toUpperCase();if(t.length!==5){ai("Entre un code de salon à 5 lettres"),Dt("code").focus();return}Oc.init(),oo(!0),ai("");try{await _e.connect({t:"join",code:t,name:s,color:Ei,profile:pf()})}catch{Dt("menuErr").textContent||ai("Connexion impossible. Vérifie le code et ta connexion internet.")}oo(!1)};Dt("code").addEventListener("input",()=>{Dt("code").value=Dt("code").value.toUpperCase().replace(/[^A-Z]/g,"")});Dt("code").addEventListener("keydown",s=>{s.key==="Enter"&&Dt("btnJoin").click()});Dt("name").addEventListener("keydown",s=>{s.key==="Enter"&&(Dt("code").value.length===5?Dt("btnJoin"):Dt("btnCreate")).click()});const vx=()=>`${location.origin}${location.pathname}?room=${Se.code}`,gf=async(s,t)=>{try{await navigator.clipboard.writeText(s)}catch{const n=document.createElement("textarea");n.value=s,document.body.appendChild(n),n.select(),document.execCommand("copy"),n.remove()}const e=t.textContent;t.textContent="Copié !",setTimeout(()=>{t.textContent=e},1200)};Dt("btnCopy").onclick=()=>gf(Se.code,Dt("btnCopy"));Dt("btnLink").onclick=()=>gf(vx(),Dt("btnLink"));Dt("btnStart").onclick=()=>_e.send({t:"start"});Dt("btnLeave").onclick=()=>vf();function _f(){const s=Hs.some(t=>t.id===Se.id&&t.host);Dt("lobbyCode").textContent=Se.code,Dt("lobbyList").innerHTML=Hs.map(t=>`<div><span class="dot" style="background:${t.color}"></span><b>${_x(t.name)}</b>${t.id===Se.id?" (toi)":""}<span class="tag">${t.host?"👑 chef du salon":""}${t.on?"":" — déconnecté"}</span></div>`).join("")+Array.from({length:Math.max(0,4-Hs.length)},()=>`<div style="opacity:.35">En attente d'un joueur…</div>`).join(""),Dt("btnStart").style.display=s?"":"none",Dt("lobbyInfo").textContent=s?"Partage le code ou le lien, puis lance la partie quand tout le monde est là.":"En attente du lancement par le chef du salon…"}function vf(){_e.leave(),be&&(be.dispose(),be=null),Se=null,history.replaceState(null,"",location.pathname),Ri("menu")}_e.on("err",s=>{if(s.code==="resume"){_e.clearSession(),_e.wantConnected=!1,be&&(be.dispose(),be=null),Ri("menu"),ai(s.m);return}ai(s.m),Ri("menu"),be||(_e.wantConnected=!1,_e.ws&&_e.ws.close())});_e.on("joined",s=>{const t=localStorage.getItem("cl-name")||"Joueur";if(Se={id:s.id,name:Se&&Se.id===s.id?Se.name:t,color:Se&&Se.id===s.id?Se.color:Ei,code:s.code},s.state,history.replaceState(null,"",`${location.pathname}?room=${s.code}`),be){if(Dt("reconnect").classList.add("hidden"),be.hud.note("Reconnecté !"),s.stats&&be.onStats(s.stats),s.pickups)for(const[n,i]of s.pickups){const r=be.pickups.find(o=>o.id===n);r&&(r.active=!!i,r.mesh.visible=r.active)}return}const e=(s.stats||[]).find(n=>n[0]===s.id);e&&(Se.name=e[1],Se.color=e[2]),s.state==="lobby"&&(Ri("lobby"),_f())});_e.on("lobby",s=>{if(Hs=s.players,s.state,be){for(const t of s.players)be.info.set(t.id,{name:t.name,color:t.color});return}Se&&s.state==="lobby"&&(Ri("lobby"),_f())});_e.on("start",s=>{if(!be){for(const t of["menu","lobby","reconnect"])Dt(t).classList.add("hidden");be=new mx(_e,Oc,Se,localStorage.getItem("cl-gfx")||"high"),window.__game=be;for(const t of Hs)be.info.set(t.id,{name:t.name,color:t.color});s.spawn&&be.pos.set(s.spawn[0],s.spawn[1],s.spawn[2]),be.hud.note(s.resume?"Partie reprise":"Bienvenue à Cité Libre ! M : véhicules · U : améliorations · E : braquer les magasins ($ sur la carte)"),be.hud.chat(null,null,`Salon ${Se.code} — invite tes amis avec ce code`)}});_e.onStatus=(s,t,e)=>{s==="reconnecting"&&Se&&(Dt("reconnect").classList.remove("hidden"),Dt("reconnectMsg").textContent=`${e||"Reconnexion…"} (tentative ${t})`),s==="open"&&Dt("reconnect").classList.add("hidden"),s==="failed"&&(Dt("reconnectMsg").textContent="Impossible de se reconnecter.",setTimeout(()=>vf(),2500))};_e.session&&(!ro||ro.toUpperCase()===_e.session.code)&&(Se={id:0,name:localStorage.getItem("cl-name")||"Joueur",color:Ei,code:_e.session.code},Ri("reconnect"),Dt("reconnectMsg").textContent="Reprise de la partie…",_e.connect({t:"resume",code:_e.session.code,token:_e.session.token}).catch(()=>{Ri("menu")}));
