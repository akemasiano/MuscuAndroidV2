"use strict";
const CACHE_PREFIX = 'muscu-pwa-';
const CACHE_NAME = 'muscu-pwa-v2';
const APP_FILES = ['./','./index.html','./styles.css','./app.js','./supabase-config.js','./vendor/supabase.js','./manifest.webmanifest','./icons/icon.svg'];
const EXERCISES=['barbell_curl','barbell_row','bench_dips','bench_press','concentration_curl','dumbbell_iron_cross','hammer_curl','incline_dumbbell_curl','incline_dumbbell_press','kickback','lateral_raise','military_press','one_arm_row','pull_up','reverse_barbell_curl','single_dumbbell_front_raise','skull_crusher','spider_curl','standing_incline_bench_curl','waiter_curl'];
for(const name of EXERCISES){APP_FILES.push(`./assets/exercises/${name}_start.png`,`./assets/exercises/${name}_end.png`)}
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_FILES.map(file=>new Request(file,{cache:'reload'}))))));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting())});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope)||url.pathname.includes('/rest/')||url.pathname.includes('/storage/'))return;event.respondWith(fetch(request).then(response=>{if(response.ok)caches.open(CACHE_NAME).then(cache=>cache.put(request,response.clone()));return response}).catch(async()=>await caches.match(request)||(request.mode==='navigate'?caches.match('./index.html'):Response.error())))});