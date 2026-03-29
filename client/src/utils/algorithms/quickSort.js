/**
 * Quick Sort State Generator
 */
export function generateQuickSortSteps(inputArr) {
  const arr = [...inputArr];
  const steps = [];
  const sorted = new Set();

  const addStep = (vars, codeLine, description, highlighted = [], comparing = []) => {
    steps.push({ array: [...arr], highlighted, comparing, sorted: new Set(sorted), vars: { ...vars }, codeLine, description });
  };

  addStep({}, 0, 'Starting Quick Sort');

  const partition = (low, high) => {
    const pivot = arr[high];
    addStep({ low, high, pivot }, 3, `Pivot = arr[${high}] = ${pivot}`, [high]);
    let i = low - 1;

    for (let j = low; j < high; j++) {
      addStep({ low, high, pivot, i, j }, 5, `Comparing arr[${j}]=${arr[j]} with pivot ${pivot}`, [], [j, high]);
      if (arr[j] < pivot) {
        i++;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        addStep({ low, high, pivot, i, j }, 6, `Swapped arr[${i}] and arr[${j}]`, [i, j]);
      }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    addStep({ low, high, pivot, partitionIdx: i + 1 }, 8, `Pivot ${pivot} placed at index ${i + 1}`, [i + 1]);
    sorted.add(i + 1);
    return i + 1;
  };

  const quickSort = (low, high) => {
    if (low >= high) {
      if (low === high) sorted.add(low);
      return;
    }
    addStep({ low, high }, 1, `Sorting sub-array [${low}..${high}]`, [low, high]);
    const pi = partition(low, high);
    quickSort(low, pi - 1);
    quickSort(pi + 1, high);
  };

  quickSort(0, arr.length - 1);
  arr.forEach((_, i) => sorted.add(i));
  addStep({}, 10, 'Array sorted!');

  return steps;
}

export const QUICK_SORT_CODE = [
  'function quickSort(arr, low, high) {',
  '  if (low < high) {',
  '    const pi = partition(arr, low, high);',
  '    quickSort(arr, low, pi - 1);',
  '    quickSort(arr, pi + 1, high);',
  '  }',
  '}',
  'function partition(arr, low, high) {',
  '  const pivot = arr[high];',
  '  // move smaller elements left',
  '  swap(arr[i+1], arr[high]);',
  '  return i + 1;',
  '}',
];
