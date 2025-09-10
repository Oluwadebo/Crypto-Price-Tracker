import React, { useEffect, useState, useRef } from 'react';

const CryptoPriceTracker = () => {
  const [coins, setCoins] = useState([]);
  const [global, setGlobal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currency, setCurrency] = useState('usd');
  const [extraCurrencies, setExtraCurrencies] = useState(['ngn']);
  const [extraPrices, setExtraPrices] = useState({});
  const prevData = useRef({});

  const currencySymbols = {
    usd: '$',
    eur: '€',
    ngn: '₦',
    gbp: '£',
    jpy: '¥',
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const resCoins = await fetch(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=15&page=1&sparkline=false&price_change_percentage=24h`
      );
      const dataCoins = await resCoins.json();
console.log(dataCoins);

      const resGlobal = await fetch('https://api.coingecko.com/api/v3/global');
      const dataGlobal = await resGlobal.json();

      setCoins((prev) => {
        prev.forEach((coin) => {
          prevData.current[coin.id] = {
            price: coin.current_price,
            change: coin.price_change_percentage_24h,
          };
        });
        return dataCoins;
      });
      if (extraCurrencies.length > 0) {
        const ids = dataCoins.map((c) => c.id).join(',');
        const vs = extraCurrencies.join(',');
        const resExtra = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=${vs}`
        );
        const dataExtra = await resExtra.json();

        setExtraPrices(dataExtra);
      }

      setGlobal(dataGlobal.data);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      // console.error('Error fetching data:', err);
    }
  };

  useEffect(() => {
    const fetchIfVisible = () => {
      if (!document.hidden) {
        fetchData();
      }
    };
    fetchIfVisible();
    const interval = setInterval(fetchIfVisible, 60000);
    document.addEventListener('visibilitychange', fetchIfVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', fetchIfVisible);
    };
  }, [currency, extraCurrencies]);

  const filteredCoins = coins.filter(
    (coin) =>
      coin.name.toLowerCase().includes(search.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(search.toLowerCase())
  );

  const quickCoins = coins.filter((c) =>
    ['bitcoin', 'ethereum', 'solana'].includes(c.id)
  );

  const getFlashClass = (coin, type) => {
    const old = prevData.current[coin.id];
    if (!old) return '';
    if (type === 'price') {
      if (coin.current_price > old.price) return 'flash-green';
      if (coin.current_price < old.price) return 'flash-red';
    }
    if (type === 'change') {
      if (coin.price_change_percentage_24h > old.change) return 'flash-green';
      if (coin.price_change_percentage_24h < old.change) return 'flash-red';
    }
    return '';
  };

  return (
    <div style={{ backgroundColor: '#0b0d10', minHeight: '100vh' }}>
      <header
        className="text-center py-5"
        style={{
          background: 'linear-gradient(135deg, #0b0d10, #12151a, #1a1f27)',
          color: '#e9eef5',
        }}
      >
        <h1 className="fw-bold" style={{ color: '#4f8cff' }}>
          🌐 Crypto Price Tracker
        </h1>
        <p className="lead text-light">
          Track live cryptocurrency prices, market cap, and changes in multiple
          currencies at once in real-time.
        </p>
        <small style={{ color: '#94a3b8' }}>⏱ Auto-refresh every 60s</small>
      </header>

      <div className="container py-4">
        <div className="row mb-4">
          <div className="col-md-5">
            <label className="text-light mb-1">Primary Currency</label>
            <select
              className="form-select bg-dark text-light border-0"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              <option value="usd">USD – US Dollar</option>
              <option value="eur">EUR – Euro</option>
              <option value="ngn">NGN – Nigerian Naira</option>
              <option value="gbp">GBP – British Pound</option>
              <option value="jpy">JPY – Japanese Yen</option>
            </select>
          </div>
          <div className="col-md-5">
            <label className="text-light mb-1">Extra Currencies</label>
            <div className="d-flex gap-2">
              {['usd', 'eur', 'ngn', 'gbp', 'jpy'].map((cur) => (
                <button
                  key={cur}
                  className={`btn btn-sm ${
                    extraCurrencies.includes(cur)
                      ? 'btn-success'
                      : 'btn-outline-light'
                  }`}
                  onClick={() =>
                    setExtraCurrencies((prev) =>
                      prev.includes(cur)
                        ? prev.filter((c) => c !== cur)
                        : [...prev, cur]
                    )
                  }
                  aria-label={`Toggle ${cur.toUpperCase()}`}
                >
                  {cur.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="col-md-2">
            <button
              onClick={fetchData}
              className="btn btn-primary btn-sm d-flex align-items-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm"
                    role="status"
                    aria-hidden="true"
                  ></span>
                  Refreshing...
                </>
              ) : (
                <>
                  <i className="bi bi-arrow-repeat"></i>🔄 Refresh
                </>
              )}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="d-flex justify-content-center align-items-center py-5">
            <div className="spinner-border text-light" role="status"></div>
          </div>
        ) : (
          <>
            <div className="row g-4 mb-4 text-center">
              {global && (
                <div className="col-md-4">
                  <div
                    className="card shadow-lg border-0 rounded-3"
                    style={{ backgroundColor: '#12151a', color: '#e9eef5' }}
                  >
                    <div className="card-body">
                      <h6 style={{ color: '#94a3b8' }}>Global Market Cap</h6>
                      <h4 style={{ color: '#20d6a7' }}>
                        {currencySymbols[currency]}
                        {Number(
                          global.total_market_cap[currency]
                        ).toLocaleString()}
                      </h4>
                    </div>
                  </div>
                </div>
              )}
              {global && (
                <div className="col-md-4">
                  <div
                    className="card shadow-lg border-0 rounded-3"
                    style={{ backgroundColor: '#12151a', color: '#e9eef5' }}
                  >
                    <div className="card-body">
                      <h6 style={{ color: '#94a3b8' }}>24h Volume</h6>
                      <h4 style={{ color: '#4f8cff' }}>
                        {currencySymbols[currency]}
                        {Number(global.total_volume[currency]).toLocaleString()}
                      </h4>
                    </div>
                  </div>
                </div>
              )}
              {global && (
                <div className="col-md-4">
                  <div
                    className="card shadow-lg border-0 rounded-3"
                    style={{ backgroundColor: '#12151a', color: '#e9eef5' }}
                  >
                    <div className="card-body">
                      <h6 style={{ color: '#94a3b8' }}>BTC Dominance</h6>
                      <h4 style={{ color: '#ffb347' }}>
                        {global.market_cap_percentage.btc.toFixed(3)}%
                      </h4>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="row g-4 mb-5">
              {quickCoins.map((coin) => (
                <div key={coin.id} className="col-md-4">
                  <div
                    className="card shadow-lg border-0 rounded-3"
                    style={{ backgroundColor: '#1a1f27', color: '#e9eef5' }}
                  >
                    <div className="card-body d-flex align-items-center">
                      <img
                        src={coin.image}
                        alt={coin.name}
                        width="36"
                        height="36"
                        className="me-3"
                      />
                      <div>
                        <h6 className="mb-1">
                          {coin.name} ({coin.symbol.toUpperCase()})
                        </h6>
                        <h5 style={{ color: '#20d6a7' }}>
                          {currencySymbols[currency]}
                          {coin.current_price.toLocaleString()}
                        </h5>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="row mb-4">
          <div className="col-md-6 mx-auto">
            <input
              type="text"
              className="form-control rounded-3 shadow-sm"
              placeholder="🔍 Search for a coin (e.g. Bitcoin, ETH, SOL)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                backgroundColor: '#12151a',
                color: '#e9eef5',
                border: '1px solid #4f8cff',
              }}
            />
          </div>
        </div>

        {loading ? (
          <div className="d-flex justify-content-center align-items-center py-5">
            <div className="spinner-border text-light" role="status"></div>
          </div>
        ) : (
          <div className="table-responsive shadow-lg rounded-3">
            <table className="table table-dark table-hover align-middle mb-0">
              <thead style={{ backgroundColor: '#12151a' }}>
                <tr>
                  <th>#</th>
                  <th>Coin</th>
                  <th>Price ({currency.toUpperCase()})</th>
                  {extraCurrencies.map((cur) => (
                    <th key={cur}>Price ({cur.toUpperCase()})</th>
                  ))}
                  <th>24h Change</th>
                  <th>Market Cap</th>
                </tr>
              </thead>
              <tbody>
                {filteredCoins.length > 0 ? (
                  filteredCoins.map((coin, i) => (
                    <tr key={coin.id}>
                      <td>{i + 1}</td>
                      <td>
                        <img
                          src={coin.image}
                          alt={coin.name}
                          width="24"
                          height="24"
                          className="me-2"
                        />
                        {coin.name} <small>{coin.symbol.toUpperCase()}</small>
                      </td>
                      <td
                        className={getFlashClass(coin, 'price')}
                        style={{ color: '#20d6a7' }}
                      >
                        {currencySymbols[currency]}
                        {coin.current_price.toLocaleString()}
                      </td>
                      {extraCurrencies.map((cur) => (
                        <td key={cur} style={{ color: '#9ad' }}>
                          {currencySymbols[cur] || ''}{' '}
                          {extraPrices[coin.id] &&
                            extraPrices[coin.id][cur]?.toLocaleString()}
                        </td>
                      ))}
                      <td
                        className={getFlashClass(coin, 'change')}
                        style={{
                          color:
                            coin.price_change_percentage_24h >= 0
                              ? '#4caf50'
                              : '#ff6b6b',
                        }}
                      >
                        {coin.price_change_percentage_24h.toFixed(1)}%
                      </td>
                      <td className="text-light">
                        {currencySymbols[currency]}
                        {coin.market_cap.toLocaleString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center">
                      No matching coins found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <footer
        className="text-center py-3 mt-4"
        style={{ backgroundColor: '#12151a', color: '#94a3b8' }}
      >
        Powered by{' '}
        <a
          href="https://www.coingecko.com"
          target="_blank"
          rel="noreferrer"
          style={{ color: '#4f8cff' }}
        >
          CoinGecko API
        </a>
      </footer>

      <style>{`
        .flash-green { animation: flashGreen 1s ease-in-out; }
        .flash-red { animation: flashRed 1s ease-in-out; }
        @keyframes flashGreen {
  0% { background-color: rgba(0, 255, 0, 0.2); color: #4caf50; }
  100% { background-color: transparent; color: inherit; }
}
@keyframes flashRed {
  0% { background-color: rgba(255, 0, 0, 0.2); color: #ff6b6b; }
  100% { background-color: transparent; color: inherit; }
}
      `}</style>
    </div>
  );
};

export default CryptoPriceTracker;
