import React, { useEffect, useState, useRef } from 'react';

const CryptoPriceTracker = () => {
  const [coins, setCoins] = useState([]);
  const [global, setGlobal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const prevPrices = useRef({});

  const fetchData = async () => {
    try {
      const resCoins = await fetch(
        'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=false'
      );
      const dataCoins = await resCoins.json();

      const resGlobal = await fetch('https://api.coingecko.com/api/v3/global');
      const dataGlobal = await resGlobal.json();

      setCoins((prev) => {
        // Track old prices
        prev.forEach((coin) => {
          prevPrices.current[coin.id] = coin.price_change_percentage_24h;
        });
        return dataCoins;
      });
      setGlobal(dataGlobal.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  // Initial + auto-refresh every 60s
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const filteredCoins = coins.filter(
    (coin) =>
      coin.name.toLowerCase().includes(search.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(search.toLowerCase())
  );

  const quickCoins = coins.filter((c) =>
    ['bitcoin', 'ethereum', 'solana'].includes(c.id)
  );

  // Add flash effect
  const getFlashClass = (coin) => {
    const oldValue = prevPrices.current[coin.id];
    const newValue = coin.price_change_percentage_24h;
    if (oldValue === undefined) return '';
    if (newValue > oldValue) return 'flash-green';
    if (newValue < oldValue) return 'flash-red';
    return '';
  };

  return (
    <div style={{ backgroundColor: '#0b0d10', minHeight: '100vh' }}>
      {/* Hero */}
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
          Track live cryptocurrency prices, market cap, and changes in
          real-time.
          Lorem ipsum dolor, sit amet consectetur adipisicing elit. Tempore iure rem libero labore deleniti sequi quibusdam laborum officiis delectus tenetur a porro modi, maiores hic nihil cumque. Repellendus, alias neque!
        </p>
        <small className="" style={{ color: '#94a3b8' }}>
          ⏱ Auto-refresh every 30 seconds
        </small>
      </header>

      <div className="container py-4">
        {/* Info Cards */}
        {loading ? (
          <div className="text-center text-light mb-4">Loading summary...</div>
        ) : (
          <>
            <div className="row g-4 mb-4">
              {/* Global Market Cap */}
              {global && (
                <div className="col-md-4">
                  <div
                    className="card text-center shadow-lg border-0 rounded-3"
                    style={{ backgroundColor: '#12151a', color: '#e9eef5' }}
                  >
                    <div className="card-body">
                      <h6 className="text-muted">Global Market Cap</h6>
                      <h4 style={{ color: '#20d6a7' }}>
                        ${Number(global.total_market_cap.usd).toLocaleString()}
                      </h4>
                    </div>
                  </div>
                </div>
              )}

              {/* Global 24h Volume */}
              {global && (
                <div className="col-md-4">
                  <div
                    className="card text-center shadow-lg border-0 rounded-3"
                    style={{ backgroundColor: '#12151a', color: '#e9eef5' }}
                  >
                    <div className="card-body">
                      <h6 className="text-muted">24h Volume</h6>
                      <h4 style={{ color: '#4f8cff' }}>
                        ${Number(global.total_volume.usd).toLocaleString()}
                      </h4>
                    </div>
                  </div>
                </div>
              )}

              {/* BTC Dominance */}
              {global && (
                <div className="col-md-4">
                  <div
                    className="card text-center shadow-lg border-0 rounded-3"
                    style={{ backgroundColor: '#12151a', color: '#e9eef5' }}
                  >
                    <div className="card-body">
                      <h6 className="text-muted">BTC Dominance</h6>
                      <h4 style={{ color: '#ffb347' }}>
                        {global.market_cap_percentage.btc.toFixed(2)}%
                      </h4>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick glance top coins */}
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
                          ${coin.current_price.toLocaleString()}
                        </h5>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Search */}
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

        {/* Table */}
        {loading ? (
          <div className="text-center text-light">Loading prices...</div>
        ) : (
          <div className="table-responsive shadow-lg rounded-3">
            <table className="table table-dark table-hover align-middle mb-0">
              <thead style={{ backgroundColor: '#12151a' }}>
                <tr>
                  <th>#</th>
                  <th>Coin</th>
                  <th>Price (USD)</th>
                  <th>24h Change</th>
                  <th>Market Cap</th>
                </tr>
              </thead>
              <tbody>
                {filteredCoins.length > 0 ? (
                  filteredCoins.map((coin, index) => (
                    <tr key={coin.id}>
                      <td>{index + 1}</td>
                      <td>
                        <img
                          src={coin.image}
                          alt={coin.name}
                          width="24"
                          height="24"
                          className="me-2"
                        />
                        <span style={{ color: '#e9eef5' }}>{coin.name}</span>{' '}
                        <small className="text-muted">
                          {coin.symbol.toUpperCase()}
                        </small>
                      </td>
                      <td style={{ color: '#20d6a7' }}>
                        ${coin.current_price.toLocaleString()}
                      </td>
                      <td
                        className={getFlashClass(coin)}
                        style={{
                          color:
                            coin.price_change_percentage_24h >= 0
                              ? '#4caf50'
                              : '#ff6b6b',
                          fontWeight: '500',
                        }}
                      >
                        {coin.price_change_percentage_24h.toFixed(2)}%
                      </td>
                      <td className="text-light">
                        ${coin.market_cap.toLocaleString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="text-center"
                      style={{ color: '#94a3b8' }}
                    >
                      No matching coins found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer */}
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

      {/* Flash Animation Styles */}
      <style>{`
        .flash-green {
          animation: flashGreen 1s ease-in-out;
        }
        .flash-red {
          animation: flashRed 1s ease-in-out;
        }
        @keyframes flashGreen {
          0% { background-color: rgba(0, 255, 0, 0.2); }
          100% { background-color: transparent; }
        }
        @keyframes flashRed {
          0% { background-color: rgba(255, 0, 0, 0.2); }
          100% { background-color: transparent; }
        }
      `}</style>
    </div>
  );
};
export default CryptoPriceTracker;
