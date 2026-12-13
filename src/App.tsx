import {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';

export function App() {
  const [count, setCount] = useState(0);
  return (
    <main style={{padding: 32}}>
      <h1>my-3d-model</h1>
      <Button
        label={`클릭 ${count}회`}
        variant="primary"
        onClick={() => setCount((c) => c + 1)}
      />
    </main>
  );
}
