import { useEffect, useState } from 'react'

// Gets the date and time from datetime.php (PHP runs on the Apache server)
export default function ServerTime() {
  const [data, setData] = useState(null)

  useEffect(() => {
    fetch('datetime.php')
      .then((response) => response.json())
      .then((json) => setData(json))
      .catch(() => setData({ date: 'Could not reach the server', time: '--:--:--' }))
  }, [])

  return (
    <section className="card">
      <h1>Server Date and Time</h1>
      {data ? (
        <>
          <p>Date: {data.date}</p>
          <p>Time: {data.time}</p>
        </>
      ) : (
        <p>Loading...</p>
      )}
    </section>
  )
}
