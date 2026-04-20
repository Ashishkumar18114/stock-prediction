content = open('src/app/page.tsx', encoding='utf-8').read()

old = '''    setMounted(true);
    const ws = new WebSocket("ws://localhost:5000");
    ws.onopen = () => setConn(true);
    ws.onclose = () => setConn(false);
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.type === "PRICE_UPDATE") {
        setPrev(p => ({ ...p }));
        setPrices(msg.data);
        setTime(new Date(msg.timestamp).toLocaleTimeString());
      }
    };
    return () => ws.close();'''

new = '''    setMounted(true);

    // Fetch real prices from Yahoo Finance every 15 seconds
    const fetchRealPrices = async () => {
      try {
        const r = await fetch("http://localhost:5000/api/live-prices");
        const data = await r.json();
        if (data.prices) {
          setPrev(p => ({ ...p }));
          setPrices(data.prices);
          setTime(new Date().toLocaleTimeString() + " (Live)");
          setConn(true);
        }
      } catch { setConn(false); }
    };

    fetchRealPrices();
    const interval = setInterval(fetchRealPrices, 15000);

    // Also connect WebSocket for fast updates
    const ws = new WebSocket("ws://localhost:5000");
    ws.onopen = () => setConn(true);
    ws.onclose = () => {};
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.type === "PRICE_UPDATE" && !document.hidden) {
        setTime(new Date(msg.timestamp).toLocaleTimeString());
      }
    };
    return () => { ws.close(); clearInterval(interval); };'''

if old in content:
    content = content.replace(old, new)
    open('src/app/page.tsx', 'w', encoding='utf-8').write(content)
    print('Real prices connected OK')
else:
    print('Pattern not found')