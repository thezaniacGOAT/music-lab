const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const server = http.createServer((request, response) => {
  if (!['/', '/index.html'].includes(request.url)) return response.writeHead(404).end();
  response.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  response.end(fs.readFileSync(path.join(__dirname,'index.html')));
});
server.listen(0,'127.0.0.1',()=>{
  const url = 'http://127.0.0.1:'+server.address().port+'/';
  console.log('Music Lab is running at '+url+' • Close this window to stop.');
  if(process.argv.includes('--open') && process.platform==='win32')
    require('node:child_process').spawn('explorer.exe',[url],{detached:true,stdio:'ignore'}).unref();
});
module.exports=server;
