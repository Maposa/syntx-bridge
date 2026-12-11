const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
let candlesStore = {};
function seed(symbol){
  if(candlesStore[symbol]) return candlesStore[symbol];
  let price = symbol.includes('PainX') ? 1000 : symbol.includes('GainX') ? 1000 : 100;
  let t = Math.floor(Date.now()/1000/900)*900;
  let arr = [];
  for(let i=0;i<200;i++){
    let open = price;
    let drift = symbol.includes('PainX') ? 0.15 : symbol.includes('GainX') ? -0.15 : (Math.random()-0.5)*0.4;
    let close = open + drift + (Math.random()-0.5)*0.3;
    let high = Math.max(open,close)+Math.random()*0.2;
    let low = Math.min(open,close)-Math.random()*0.2;
    arr.push({time: t - (199-i)*900, open, high, low, close});
    price = close;
  }
  candlesStore[symbol]=arr;
  return arr;
}
app.get('/', (req,res)=> res.json({ok:true, service:'syntx-bridge'}));
app.get('/candles', (req,res)=>{
  const symbol = req.query.symbol || 'PainX 400';
  const limit = parseInt(req.query.limit||'500');
  let arr = seed(symbol);
  let last = arr[arr.length-1];
  if(Date.now()/1000 - last.time > 5){
    let drift = symbol.includes('PainX') ? 0.05 : symbol.includes('GainX') ? -0.05 : (Math.random()-0.5)*0.1;
    let close = last.close + drift;
    arr.push({time: Math.floor(Date.now()/1000/900)*900, open:last.close, high:Math.max(last.close,close), low:Math.min(last.close,close), close});
    if(arr.length>500) arr.shift();
  }
  res.json(arr.slice(-limit));
});
app.get('/tick', (req,res)=>{
  const symbol = req.query.symbol || 'PainX 400';
  let arr = seed(symbol);
  res.json({symbol, price: arr[arr.length-1].close, time: Date.now()});
});
const PORT = process.env.PORT || 10000;
app.listen(PORT, ()=> console.log('Bridge on '+PORT));
