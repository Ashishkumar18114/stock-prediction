content = open('src/app/page.tsx', encoding='utf-8').read()

old_buy = 'onClick={() => { const sym = (document.querySelectorAll("select")[0] as HTMLSelectElement).value; const qty = (document.querySelectorAll("input")[0] as HTMLInputElement).value; alert("BUY ORDER PLACED\\nSymbol: " + sym + "\\nQty: " + qty); }}>BUY</button>'

old_sell = 'onClick={() => { const sym = (document.querySelectorAll("select")[0] as HTMLSelectElement).value; const qty = (document.querySelectorAll("input")[0] as HTMLInputElement).value; alert("SELL ORDER PLACED\\nSymbol: " + sym + "\\nQty: " + qty); }}>SELL</button>'

new_buy = '''onClick={async () => {
  const sym = (document.querySelectorAll("select")[0] as HTMLSelectElement).value;
  const qty = (document.querySelectorAll("input")[0] as HTMLInputElement).value;
  const price = prices[sym] || 0;
  const r = await fetch("http://localhost:5000/api/trades", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({symbol:sym,type:"BUY",quantity:Number(qty),price})});
  const d = await r.json();
  alert(d.success ? "BUY SAVED! ID:"+d.id+" "+qty+" x "+sym+" @ Rs "+price : "Error: "+d.error);
}}>BUY</button>'''

new_sell = '''onClick={async () => {
  const sym = (document.querySelectorAll("select")[0] as HTMLSelectElement).value;
  const qty = (document.querySelectorAll("input")[0] as HTMLInputElement).value;
  const price = prices[sym] || 0;
  const r = await fetch("http://localhost:5000/api/trades", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({symbol:sym,type:"SELL",quantity:Number(qty),price})});
  const d = await r.json();
  alert(d.success ? "SELL SAVED! ID:"+d.id+" "+qty+" x "+sym+" @ Rs "+price : "Error: "+d.error);
}}>SELL</button>'''

if old_buy in content:
    content = content.replace(old_buy, new_buy)
    content = content.replace(old_sell, new_sell)
    open('src/app/page.tsx', 'w', encoding='utf-8').write(content)
    print('Done! BUY/SELL now saves to database')
else:
    print('Not found')