const express=require('express');
const cors=require('cors');
const {ExpressPeerServer}=require('peer');
const os=require('os');
const path=require('path');
const http=require('http');
const PORT=Number(process.env.PEER_PORT||process.env.PORT||3001);
const allowed=(process.env.FRONTEND_ORIGINS||'http://localhost:3000,http://127.0.0.1:3000').split(',').map(x=>x.trim()).filter(Boolean);
function lanOrigin(origin){const m=typeof origin==='string'&&origin.match(/^http:\/\/([^/:]+):3000$/);if(!m)return false;const a=m[1].split('.').map(Number);if(a.length!==4||a.some(n=>!Number.isInteger(n)||n<0||n>255))return false;return a[0]===10||(a[0]===192&&a[1]===168)||(a[0]===172&&a[1]>=16&&a[1]<=31);}
const app=express();app.disable('x-powered-by');
app.use(cors({origin(origin,cb){if(!origin||allowed.includes(origin)||lanOrigin(origin))return cb(null,true);return cb(new Error('Frontend origin not allowed'));},methods:['GET','POST','OPTIONS'],allowedHeaders:['Content-Type','Authorization'],credentials:true,optionsSuccessStatus:200}));
app.get('/health',(req,res)=>res.json({status:'ok',service:'p2p-signaling',timestamp:new Date().toISOString()}));
app.use(express.static(path.join(__dirname,'build')));
const server=http.createServer(app);
const peerServer=ExpressPeerServer(server,{path:'/myapp',allow_discovery:true,debug:false,proxied:false});
app.use('/peerjs',peerServer);
app.get('*',(req,res,next)=>res.sendFile(path.join(__dirname,'build','index.html'),error=>{if(error)next();}));
function getLocalIPs(){const result=[];for(const [name,entries] of Object.entries(os.networkInterfaces()))for(const item of entries||[])if(item.family==='IPv4'&&!item.internal)result.push({name,address:item.address});return result;}
server.listen(PORT,'0.0.0.0',()=>{console.log('P2P signaling server listening on port '+PORT);console.log('PeerJS endpoint: /peerjs/myapp');getLocalIPs().forEach(x=>console.log(x.name+': http://'+x.address+':'+PORT));});
peerServer.on('connection',client=>console.log('Peer connected:',client.getId()));
peerServer.on('disconnect',client=>console.log('Peer disconnected:',client.getId()));
function shutdown(signal){console.log(signal+' received; closing P2P server...');server.close(error=>{if(error){console.error(error);process.exitCode=1;}});}
process.once('SIGINT',()=>shutdown('SIGINT'));process.once('SIGTERM',()=>shutdown('SIGTERM'));
server.on('error',error=>console.error('P2P server error:',error));
