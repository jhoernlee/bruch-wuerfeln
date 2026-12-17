/* Kleiner MQTT-3.1.1-Client über WebSocket (nur QoS 0) für die Live-Verbindung
   zwischen Schüler-App und Lehrer-Ansicht. Ersetzt ntfy.sh, das Nachrichten aus Webseiten inzwischen blockiert. */
'use strict';
const MQTT_BROKERS = [
  { url: 'wss://public.cloud.shiftr.io', user: 'public', pass: 'public' }, /* Port 443, geht auch in strengen Schulnetzen */
  { url: 'wss://broker.hivemq.com:8884/mqtt' }
];
const MQTT_TOPIC = room => 'bruchwuerfeln/' + room;
function mqttClient(opts) {
  /* opts: { brokers, onMessage(topic, text, retained), onState(state), subscribe: ['topic/+'] }
     Mit mehreren Brokern: Wechsel zum nächsten, wenn einer nicht erreichbar ist. */
  const BR = opts.brokers || MQTT_BROKERS;
  const te = new TextEncoder(), td = new TextDecoder();
  const str = s => { const b = te.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const len = n => { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; o.push(d); } while (n); return o; };
  const pkt = (h, body) => new Uint8Array([h, ...len(body.length), ...body]);
  let ws = null, bi = 0, buf = new Uint8Array(0), ready = false, ping = null, retry = null, queue = [], pid = 1, closed = false, fails = 0;
  const C = { ready: () => ready, broker: () => BR[bi].url };
  function state(s) { if (opts.onState) opts.onState(s); }
  function connect() {
    if (closed) return;
    const B = BR[bi];
    try { ws = new WebSocket(B.url, 'mqtt'); } catch (e) { return fail(); }
    ws.binaryType = 'arraybuffer';
    let opened = false;
    const to = setTimeout(() => { if (!ready) { try { ws.close(); } catch (e) {} } }, 8000);
    ws.onopen = () => {
      opened = true;
      let flags = 2, pay = str('bw' + Math.random().toString(36).slice(2, 12));
      if (B.user) { flags |= 128; pay = pay.concat(str(B.user)); }
      if (B.pass) { flags |= 64; pay = pay.concat(str(B.pass)); }
      ws.send(pkt(0x10, [...str('MQTT'), 4, flags, 0, 45, ...pay]));
    };
    ws.onmessage = ev => {
      const d = new Uint8Array(ev.data), nb = new Uint8Array(buf.length + d.length); nb.set(buf); nb.set(d, buf.length); buf = nb;
      for (;;) {
        if (buf.length < 2) break;
        let mul = 1, rl = 0, i = 1, b;
        do { if (i >= buf.length) return; b = buf[i++]; rl += (b & 127) * mul; mul *= 128; } while (b & 128);
        if (buf.length < i + rl) break;
        handle(buf[0], buf.subarray(i, i + rl)); buf = buf.slice(i + rl);
      }
    };
    ws.onclose = () => { clearTimeout(to); clearInterval(ping); const was = ready; ready = false; buf = new Uint8Array(0); if (closed) return; if (!was) fail(); else { state('err'); retry = setTimeout(connect, 2000); } };
    ws.onerror = () => {};
  }
  function fail() { fails++; bi = (bi + 1) % BR.length; state('err'); retry = setTimeout(connect, fails < BR.length ? 300 : 5000); }
  function handle(h, b) {
    const type = h >> 4;
    if (type === 2) { /* CONNACK */
      if (b[1] !== 0) { try { ws.close(); } catch (e) {} return; }
      ready = true; fails = 0; state('ok');
      ping = setInterval(() => { try { ws.send(new Uint8Array([0xC0, 0])); } catch (e) {} }, 30000);
      (opts.subscribe || []).forEach(t => { const id = pid++ & 0xffff || 1; ws.send(pkt(0x82, [id >> 8, id & 255, ...str(t), 0])); });
      const q = queue; queue = []; q.forEach(p => ws.send(p));
    } else if (type === 3) { /* PUBLISH */
      const tl = (b[0] << 8) | b[1], topic = td.decode(b.subarray(2, 2 + tl));
      let o = 2 + tl; if ((h >> 1) & 3) o += 2;
      if (opts.onMessage) opts.onMessage(topic, td.decode(b.subarray(o)), !!(h & 1));
    }
  }
  C.publish = (topic, text, retain) => {
    const p = pkt(0x30 | (retain ? 1 : 0), [...str(topic), ...te.encode(text)]);
    if (ready) { try { ws.send(p); return true; } catch (e) {} }
    queue.push(p); if (queue.length > 60) queue.shift();
    return false;
  };
  C.close = () => { closed = true; clearTimeout(retry); clearInterval(ping); try { ws.send(new Uint8Array([0xE0, 0])); ws.close(); } catch (e) {} };
  connect();
  return C;
}
