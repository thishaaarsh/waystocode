/**
 * Insertion Sort State Generator
 */
export function generateInsertionSortSteps(inputArr) {
  const arr = [...inputArr];
  const steps = [];
  const sorted = new Set();
  sorted.add(0);

  const addStep = (vars, codeLine, description, highlighted = [], comparing = []) => {
    steps.push({ array: [...arr], highlighted, comparing, sorted: new Set(sorted), vars: { ...vars }, codeLine, description });
  };

  addStep({}, 0, 'Starting Insertion Sort — first element is trivially sorted');

  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    addStep({ i, key }, 2, `Pick key = arr[${i}] = ${key}`, [i]);
    let j = i - 1;

    while (j >= 0 && arr[j] > key) {
      addStep({ i, key, j }, 3, `Comparing ${arr[j]} > ${key} — shift right`, [], [j, j + 1]);
      arr[j + 1] = arr[j];
      addStep({ i, key, j }, 4, `Shifted arr[${j}] → arr[${j + 1}]`, [j + 1]);
      j--;
    }
    arr[j + 1] = key;
    sorted.add(i);
    addStep({ i, key, insertedAt: j + 1 }, 5, `Inserted ${key} at index ${j + 1}`, [j + 1]);
  }

  arr.forEach((_, i) => sorted.add(i));
  addStep({}, 6, 'Array sorted!');

  return steps;
}

export const INSERTION_SORT_CODE = [
  'function insertionSort(arr) {',
  '  for (let i = 1; i < arr.length; i++) {',
  '    const key = arr[i];',
  '    let j = i - 1;',
  '    while (j >= 0 && arr[j] > key)',
  '      arr[j+1] = arr[j]; j--;',
  '    arr[j+1] = key;',
  '  }',
  '}',
];
