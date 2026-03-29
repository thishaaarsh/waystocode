/**
 * Merge Sort State Generator
 * Returns an array of step snapshots for animation.
 * Each snapshot: { array, highlighted: [i,j], comparing: [], sorted: Set, vars: {}, codeLine: number, description: string }
 */
export function generateMergeSortSteps(inputArr) {
  const arr = [...inputArr];
  const steps = [];
  const sorted = new Set();

  const addStep = (array, vars, codeLine, description, highlighted = [], comparing = []) => {
    steps.push({ array: [...array], highlighted, comparing, sorted: new Set(sorted), vars: { ...vars }, codeLine, description });
  };

  addStep(arr, {}, 0, 'Starting Merge Sort');

  const merge = (arr, left, mid, right) => {
    const L = arr.slice(left, mid + 1);
    const R = arr.slice(mid + 1, right + 1);
    let i = 0, j = 0, k = left;

    addStep(arr, { left, mid, right, i, j, k }, 5, `Merging [${left}..${mid}] and [${mid+1}..${right}]`, [left, right]);

    while (i < L.length && j < R.length) {
      addStep(arr, { left, mid, right, i, j, k }, 6, `Comparing L[${i}]=${L[i]} vs R[${j}]=${R[j]}`, [], [k]);
      if (L[i] <= R[j]) {
        arr[k++] = L[i++];
        addStep(arr, { left, mid, right, i, j, k }, 7, `Placed ${arr[k-1]} from left`, [k-1]);
      } else {
        arr[k++] = R[j++];
        addStep(arr, { left, mid, right, i, j, k }, 8, `Placed ${arr[k-1]} from right`, [k-1]);
      }
    }
    while (i < L.length) { arr[k++] = L[i++]; addStep(arr, { left, mid, right, i, j, k }, 9, `Copy remaining left`, [k-1]); }
    while (j < R.length) { arr[k++] = R[j++]; addStep(arr, { left, mid, right, i, j, k }, 10, `Copy remaining right`, [k-1]); }
    for (let x = left; x <= right; x++) sorted.add(x);
  };

  const mergeSort = (arr, left, right) => {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    addStep(arr, { left, right, mid }, 2, `Split: left=${left}, mid=${mid}, right=${right}`, [left, mid, right]);
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);
  };

  mergeSort(arr, 0, arr.length - 1);
  arr.forEach((_, i) => sorted.add(i));
  addStep(arr, {}, 11, 'Array sorted!', [], [], Array.from({ length: arr.length }, (_, i) => i));

  return steps;
}

export const MERGE_SORT_CODE = [
  'function mergeSort(arr, left, right) {',
  '  if (left >= right) return;',
  '  const mid = Math.floor((left + right) / 2);',
  '  mergeSort(arr, left, mid);',
  '  mergeSort(arr, mid + 1, right);',
  '  merge(arr, left, mid, right);',
  '}',
  'function merge(arr, left, mid, right) {',
  '  // compare and place elements',
  '  if (L[i] <= R[j]) arr[k++] = L[i++];',
  '  else arr[k++] = R[j++];',
  '  // copy remaining elements',
  '}',
];
