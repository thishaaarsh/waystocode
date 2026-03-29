/**
 * Binary Search State Generator
 */
export function generateBinarySearchSteps(inputArr, target) {
  const arr = [...inputArr].sort((a, b) => a - b);
  const steps = [];

  const addStep = (vars, codeLine, description, highlighted = [], found = null) => {
    steps.push({ array: arr, vars: { ...vars }, codeLine, description, highlighted, found });
  };

  let left = 0, right = arr.length - 1;
  addStep({ left, right, mid: '-', target }, 0, `Binary search for ${target} in sorted array`);

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    addStep({ left, right, mid, target }, 2, `Calculate mid = ${mid}, arr[mid] = ${arr[mid]}`, [left, mid, right]);

    if (arr[mid] === target) {
      addStep({ left, right, mid, target }, 3, `Found ${target} at index ${mid}! ✓`, [mid], mid);
      return steps;
    } else if (arr[mid] < target) {
      addStep({ left, right, mid, target }, 5, `${arr[mid]} < ${target} → move left to ${mid + 1}`, [mid]);
      left = mid + 1;
    } else {
      addStep({ left, right, mid, target }, 7, `${arr[mid]} > ${target} → move right to ${mid - 1}`, [mid]);
      right = mid - 1;
    }
  }
  addStep({ left, right, mid: '-', target }, 9, `${target} not found in array`, []);
  return steps;
}

export const BINARY_SEARCH_CODE = [
  'function binarySearch(arr, target) {',
  '  let left = 0, right = arr.length - 1;',
  '  while (left <= right) {',
  '    const mid = Math.floor((left + right) / 2);',
  '    if (arr[mid] === target) return mid;',
  '    else if (arr[mid] < target)',
  '      left = mid + 1;',
  '    else',
  '      right = mid - 1;',
  '  }',
  '  return -1; // not found',
  '}',
];
