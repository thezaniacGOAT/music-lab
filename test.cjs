const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await browser.newPage();
 const errors=[];
 page.on('pageerror',e=>{console.error(e.message,e.stack);errors.push(e.message)});
 const server=require('./server.cjs'); await require('node:events').once(server,'listening'); server.unref(); await page.goto('http://127.0.0.1:'+server.address().port+'/');
 assert.deepEqual(errors,[]);
 await page.click('#audio');
 console.log(await page.innerText('#audioStatus'));
 console.log(await page.evaluate(()=>window.__labTest.controlCount));
 assert.equal(await page.innerText('#audioStatus'),'Sound enabled');
 assert.equal(await page.evaluate(()=>ctx.state),'running');
 await page.waitForFunction(()=>voices.size===0);
 for(const tab of ['monitor','game','resources','explorer','sound']){
 await page.click('[data-tab='+tab+']');
 assert(await page.isVisible('#'+tab));
 }

 for(const id of ['explorerKeys','soundKeys']){
 const keys=page.locator('#'+id+' .key');
 assert.deepEqual(await keys.evaluateAll(ks=>ks.map(k=>+k.dataset.note)),Array.from({length:25},(_,i)=>48+i));
 assert.equal(await keys.nth(12).textContent(),'C4');
 }
 await page.locator('#soundKeys .key').nth(12).hover();
 await page.mouse.down();
 await page.waitForFunction(()=>voices.has('mouse:60'));
 await page.mouse.up();
 await page.keyboard.down('a');
 await page.waitForFunction(()=>voices.has('pc:60'));
 await page.keyboard.up('a');
 assert.equal(await page.evaluate(()=>voices.size),0);
 await page.evaluate(()=>{
 window.access={inputs:new Map()};
 Object.defineProperty(navigator,'requestMIDIAccess',{value:async()=>access,configurable:true});
 });
 await page.click('#connect');
 assert(await page.isDisabled('#ports'));
 await page.evaluate(()=>{
 const port={id:'1',name:'Test keyboard',state:'connected',open:async()=>{},close:async()=>{}};
 access.inputs.set(port.id,port);
 access.onstatechange({port});
 });
 await page.selectOption('#ports','1');
 assert.match(await page.innerText('#midiStatus'),/Connected/);
 await page.evaluate(()=>input.onmidimessage({data:[144,60,90]}));
 assert.equal(await page.evaluate(()=>voices.size),1);
 assert.equal(await page.locator('#soundKeys .key').nth(12).evaluate(k=>k.classList.contains('flash')),true);
 await page.evaluate(()=>{input.state='disconnected';access.onstatechange({port:input})});
 assert.equal(await page.evaluate(()=>voices.size),0);
 assert(await page.isDisabled('#ports'));
 await page.evaluate(()=>{const port=access.inputs.get('1');port.state='connected';access.onstatechange({port})});
 await page.selectOption('#ports','1');
 await page.evaluate(()=>{for(const data of [[144,60,90],[144,60,0],[176,1,80],[224,0,64],[153,36,100]])input.onmidimessage({data})});
 assert.equal(await page.inputValue('#vibrato'),'80');
 assert.equal(await page.evaluate(()=>voices.size),0);
 assert.deepEqual(errors,[]);

 assert.equal(await page.inputValue('#volume'),'50');
 await page.waitForTimeout(450);
 const peaks=await page.evaluate(async()=>{
   const meter=ctx.createAnalyser();meter.fftSize=4096;master.connect(meter);
   const data=new Float32Array(4096),peaks=[];
   for(let i=0;i<8;i++){
     input.onmidimessage({data:[153,36+i,85]});
     if(!$('padRead').textContent.startsWith('Pad '+(i+1)+' ·'))throw Error('Pad '+(i+1));
     await new Promise(r=>setTimeout(r,65));meter.getFloatTimeDomainData(data);
     peaks.push(Math.max(...data.map(Math.abs)));
     await new Promise(r=>setTimeout(r,290));
   }
   master.disconnect(meter);return peaks;
 });
 console.log('Pad peaks',peaks);assert(peaks.every(p=>p>.01));
 for(let i=0;i<8;i++){
   await page.evaluate(i=>input.onmidimessage({data:[176,24+i,64]}),i);
   assert((await page.innerText('#knobRead')).startsWith('Knob '+(i+1)+' ·'));
 }
 assert.equal(await page.inputValue('#filter'),'64');
 assert.equal(await page.inputValue('#vibrato'),'64');
 assert.equal(await page.inputValue('#volume'),'50');
 await page.evaluate(()=>input.onmidimessage({data:[176,26,0]}));
 assert.equal(await page.inputValue('#volume'),'0');
 assert.deepEqual(errors,[]);
 console.log('PASS: tabs, sound, keyboard, simulated MIDI selection, disconnect, reconnect, notes, pad, modulation and bend');
 }finally{await browser.close()}
})();


