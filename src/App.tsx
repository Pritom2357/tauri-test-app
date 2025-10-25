import { useEffect, useState } from 'react';

function App() {
  const [message, setMessage] = useState<string>('');
  const [data, setData] = useState<string>('');

  useEffect(() => {
    fetch('http://localhost:4000/message')
      .then(res => res.json())
      .then(data => {
        setMessage(data.message);
        setData(data.data);
      })
      .catch(err => {
        console.error('Error fetching message:', err);
      });
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h1>Message from sidecar server</h1>
      <p>{message ? message : 'Loading...'}</p>
      <p>{data ? data : 'Loading...'}</p>
    </div>
  );
}

export default App;
