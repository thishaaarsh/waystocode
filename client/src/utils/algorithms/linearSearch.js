/**
 * Linear Search State Generator
 */
export function generateLinearSearchSteps(inputArr, target) {
  const arr = [...inputArr];
  const steps = [];

  const addStep = (vars, codeLine, description, highlighted = [], found = null) => {
    steps.push({ array: arr, vars: { ...vars }, codeLine, description, highlighted, found });
  };

  addStep({ target, i: '-' }, 0, `Linear search for ${target}`);

  for (let i = 0; i < arr.length; i++) {
    addStep({ target, i }, 2, `Checking arr[${i}] = ${arr[i]}`, [i]);
    if (arr[i] === target) {
      addStep({ target, i }, 3, `Found ${target} at index ${i}! ✓`, [i], i);
      return steps;
    }
    addStep({ target, i }, 4, `${arr[i]} ≠ ${target}, move on`, [i]);
  }

  addStep({ target, i: 'done' }, 5, `${target} not found in the array`);
  return steps;
}

export const LINEAR_SEARCH_CODE = [
  'function linearSearch(arr, target) {',
  '  for (let i = 0; i < arr.length; i++) {',
  '    if (arr[i] === target)',
  '      return i;  // found!',
  '    // not a match, continue',
  '  }',
  '  return -1;  // not found',
  '}',
];
