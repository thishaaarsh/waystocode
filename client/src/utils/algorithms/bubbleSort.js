/**
 * Bubble Sort State Generator
 */
export function generateBubbleSortSteps(inputArr) {
  const arr = [...inputArr];
  const steps = [];
  const sorted = new Set();
  const n = arr.length;

  const addStep = (vars, codeLine, description, highlighted = [], comparing = []) => {
    steps.push({ array: [...arr], highlighted, comparing, sorted: new Set(sorted), vars: { ...vars }, codeLine, description });
  };

  addStep({}, 0, 'Starting Bubble Sort');

  for (let i = 0; i < n - 1; i++) {
    addStep({ pass: i + 1 }, 1, `Pass ${i + 1}: bubbling largest to end`);
    for (let j = 0; j < n - i - 1; j++) {
      addStep({ pass: i + 1, j, comparing: `arr[${j}] vs arr[${j + 1}]` }, 3, `Comparing ${arr[j]} and ${arr[j + 1]}`, [], [j, j + 1]);
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        addStep({ pass: i + 1, j, swapped: true }, 4, `Swapped ${arr[j + 1]} and ${arr[j]}`, [j, j + 1]);
      }
    }
    sorted.add(n - 1 - i);
    addStep({ pass: i + 1 }, 6, `Pass ${i + 1} complete — ${arr[n - 1 - i]} in place`, [n - 1 - i]);
  }
  arr.forEach((_, i) => sorted.add(i));
  addStep({}, 7, 'Array sorted!');

  return steps;
}

export const BUBBLE_SORT_CODE = [
  'function bubbleSort(arr) {',
  '  for (let i = 0; i < n - 1; i++) {',
  '    for (let j = 0; j < n - i - 1; j++) {',
  '      if (arr[j] > arr[j+1]) {',
  '        swap(arr[j], arr[j+1]);',
  '      }',
  '    }',
  '  }  // element bubbled to correct position',
  '}',
];
