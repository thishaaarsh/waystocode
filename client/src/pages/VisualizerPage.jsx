import { useState, useEffect, useRef, useCallback } from 'react';
import { generateMergeSortSteps, MERGE_SORT_CODE } from '../utils/algorithms/mergeSort';
import { generateBinarySearchSteps, BINARY_SEARCH_CODE } from '../utils/algorithms/binarySearch';
import { generateBubbleSortSteps, BUBBLE_SORT_CODE } from '../utils/algorithms/bubbleSort';
import { generateQuickSortSteps, QUICK_SORT_CODE } from '../utils/algorithms/quickSort';
import { generateInsertionSortSteps, INSERTION_SORT_CODE } from '../utils/algorithms/insertionSort';
import { generateLinearSearchSteps, LINEAR_SEARCH_CODE } from '../utils/algorithms/linearSearch';

const ALGORITHMS = {
  bubbleSort: { label: 'Bubble Sort', code: BUBBLE_SORT_CODE, generateSteps: (arr) => generateBubbleSortSteps(arr), needsTarget: false },
  insertionSort: { label: 'Insertion Sort', code: INSERTION_SORT_CODE, generateSteps: (arr) => generateInsertionSortSteps(arr), needsTarget: false },
  mergeSort: { label: 'Merge Sort', code: MERGE_SORT_CODE, generateSteps: (arr) => generateMergeSortSteps(arr), needsTarget: false },
  quickSort: { label: 'Quick Sort', code: QUICK_SORT_CODE, generateSteps: (arr) => generateQuickSortSteps(arr), needsTarget: false },
  binarySearch: { label: 'Binary Search', code: BINARY_SEARCH_CODE, generateSteps: (arr, t) => generateBinarySearchSteps(arr, t), needsTarget: true },
  linearSearch: { label: 'Linear Search', code: LINEAR_SEARCH_CODE, generateSteps: (arr, t) => generateLinearSearchSteps(arr, t), needsTarget: true },
};

const BAR_COLORS = {
  default: '#818cf8',
  highlighted: '#6ee7b7',
  comparing: '#fbbf24',
  sorted: '#3fb950',
  found: '#f87171',
};

function SortingCanvas({ step }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!step || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const { array, highlighted = [], comparing = [], sorted = new Set(), found } = step;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const barW = Math.max(4, Math.floor((W - 40) / array.length) - 2);
    const maxVal = Math.max(...array, 1);
    const padding = 20;

    array.forEach((val, i) => {
      const barH = Math.max(8, ((val / maxVal) * (H - 60)));
      const x = padding + i * (barW + 2);
      const y = H - barH - 20;

      if (found === i) ctx.fillStyle = BAR_COLORS.found;
      else if (comparing.includes(i)) ctx.fillStyle = BAR_COLORS.comparing;
      else if (highlighted.includes(i)) ctx.fillStyle = BAR_COLORS.highlighted;
      else if (sorted.has(i)) ctx.fillStyle = BAR_COLORS.sorted;
      else ctx.fillStyle = BAR_COLORS.default;

      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0]);
      ctx.fill();

      if (array.length <= 20) {
        ctx.fillStyle = '#8b949e';
        ctx.font = '10px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(val, x + barW / 2, H - 4);
      }
    });
  }, [step]);

  return <canvas ref={canvasRef} width={700} height={260} style={{ width: '100%', height: '100%', display: 'block' }} />;
}

export default function VisualizerPage() {
  const [algoKey, setAlgoKey] = useState('bubbleSort');
  const [steps, setSteps] = useState([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [customArr, setCustomArr] = useState('38,27,43,3,9,82,10');
  const [target, setTarget] = useState('27');
  const intervalRef = useRef(null);

  const compile = useCallback(() => {
    const arr = customArr.split(',').map((n) => parseInt(n.trim())).filter((n) => !isNaN(n)).slice(0, 30);
    if (arr.length === 0) return;
    const algo = ALGORITHMS[algoKey];
    const newSteps = algo.needsTarget ? algo.generateSteps(arr, parseInt(target) || arr[0]) : algo.generateSteps(arr);
    setSteps(newSteps);
    setStepIdx(0);
    setPlaying(false);
  }, [algoKey, customArr, target]);

  useEffect(() => { compile(); }, [compile]);

  useEffect(() => {
    if (playing) {
      intervalRef.current = setInterval(() => {
        setStepIdx((i) => {
          if (i >= steps.length - 1) { setPlaying(false); return i; }
          return i + 1;
        });
      }, speed);
    }
    return () => clearInterval(intervalRef.current);
  }, [playing, speed, steps.length]);

  const currentStep = steps[stepIdx];
  const algo = ALGORITHMS[algoKey];

  return (
    <div className="visualizer-page">
      {/* Compact Toolbar */}
      <div className="card" style={{ padding: '12px 16px' }}>
        <div className="flex items-center gap-4" style={{ flexWrap: 'wrap' }}>
          <select
            id="algo-select"
            className="algo-select"
            value={algoKey}
            onChange={(e) => setAlgoKey(e.target.value)}
          >
            {Object.entries(ALGORITHMS).map(([key, a]) => (
              <option key={key} value={key}>{a.label}</option>
            ))}
          </select>

          <input
            id="array-input"
            className="form-input"
            style={{ width: 200, padding: '6px 10px', fontSize: '0.78rem' }}
            value={customArr}
            onChange={(e) => setCustomArr(e.target.value)}
            placeholder="e.g. 38,27,43,3,9,82"
          />

          {algo.needsTarget && (
            <input
              id="target-input"
              className="form-input"
              style={{ width: 80, padding: '6px 10px', fontSize: '0.78rem' }}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="Target"
            />
          )}

          <button id="play-btn" className={`btn ${playing ? 'btn-danger' : 'btn-primary'} btn-sm`} onClick={() => setPlaying((p) => !p)} disabled={stepIdx >= steps.length - 1 && !playing}>
            {playing ? '⏸ Pause' : '▶ Play'}
          </button>
          <button id="step-back-btn" className="btn btn-secondary btn-sm" onClick={() => { setPlaying(false); setStepIdx((i) => Math.max(0, i - 1)); }}>◀</button>
          <button id="step-fwd-btn" className="btn btn-secondary btn-sm" onClick={() => { setPlaying(false); setStepIdx((i) => Math.min(steps.length - 1, i + 1)); }}>▶</button>
          <button id="reset-btn" className="btn btn-ghost btn-sm" onClick={() => { setPlaying(false); setStepIdx(0); }}>↺</button>

          <div className="flex items-center gap-2" style={{ marginLeft: 'auto' }}>
            <span className="text-sm text-secondary">Speed</span>
            <input
              id="speed-slider"
              type="range"
              className="speed-slider"
              min={80} max={1500}
              value={1580 - speed}
              onChange={(e) => setSpeed(1580 - parseInt(e.target.value))}
            />
            <span className="text-sm text-secondary font-mono" style={{ minWidth: 70, textAlign: 'right' }}>
              {stepIdx + 1}/{steps.length}
            </span>
          </div>
        </div>

        {currentStep && (
          <div style={{ marginTop: 6, fontSize: '0.78rem', color: 'var(--accent-primary)', fontFamily: 'var(--font-mono)' }}>
            → {currentStep.description}
          </div>
        )}
      </div>

      {/* Panels — all in one row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: 16, flex: 1, minHeight: 0 }}>
        {/* Left: Canvas stacked over state */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0 }}>
          <div className="panel-canvas" style={{ minHeight: 260, maxHeight: 280 }}>
            {currentStep ? <SortingCanvas step={currentStep} /> : <div className="text-secondary">Loading...</div>}
          </div>
          <div className="panel-state" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
            <h3>State Tracker</h3>
            {currentStep ? (
              Object.entries(currentStep.vars).map(([k, v]) => (
                <div key={k} className="state-var">
                  <span className="state-var-name">{k}</span>
                  <span className="state-var-value">{String(v)}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-secondary">No active state</p>
            )}
          </div>
        </div>

        {/* Right: Code panel full height */}
        <div className="panel-code" style={{ overflowY: 'auto', maxHeight: '100%' }}>
          <h3>Code Viewer</h3>
          <div className="code-lines">
            {algo.code.map((line, i) => (
              <div key={i} className={`code-line${currentStep?.codeLine === i ? ' highlighted' : ''}`}>
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
