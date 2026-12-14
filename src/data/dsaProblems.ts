export interface DsaTestCase {
  input: unknown[];
  expected: unknown;
  displayInput: string;
  displayExpected: string;
}

export interface DsaProblem {
  id: string;
  title: string;
  topic:
    | 'Arrays'
    | 'Strings'
    | 'Linked Lists'
    | 'Stacks'
    | 'Queues'
    | 'Trees'
    | 'Graphs'
    | 'Hashing'
    | 'Heaps'
    | 'Tries'
    | 'Recursion'
    | 'Backtracking'
    | 'Dynamic Programming'
    | 'Greedy Algorithms'
    | 'Sorting'
    | 'Searching';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  xpReward: number;
  functionName: string;
  statement: string;
  constraints: string[];
  examples: Array<{ input: string; output: string; explanation?: string }>;
  hints: string[];
  starterCode: string;
  solutionCode: string;
  solutionExplanation: string;
  timeComplexity: string;
  spaceComplexity: string;
  testCases: DsaTestCase[];
}

export const DSA_TOPICS = [
  'Arrays',
  'Strings',
  'Linked Lists',
  'Stacks',
  'Queues',
  'Trees',
  'Graphs',
  'Hashing',
  'Heaps',
  'Tries',
  'Recursion',
  'Backtracking',
  'Dynamic Programming',
  'Greedy Algorithms',
  'Sorting',
  'Searching',
] as const;

export const DSA_PROBLEMS: DsaProblem[] = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    topic: 'Arrays',
    difficulty: 'Easy',
    xpReward: 10,
    functionName: 'twoSum',
    statement:
      'Given an array of integers `nums` and an integer `target`, return the indices `[i, j]` of the two numbers such that they add up to `target`. You may assume that each input has exactly one solution, and you may not use the same element twice.',
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      'Only one valid answer exists.',
    ],
    examples: [
      {
        input: 'nums = [2, 7, 11, 15], target = 9',
        output: '[0, 1]',
        explanation: 'nums[0] + nums[1] == 9, so we return [0, 1].',
      },
      {
        input: 'nums = [3, 2, 4], target = 6',
        output: '[1, 2]',
      },
    ],
    hints: [
      'A brute-force nested loop takes O(n^2) time. Can you look up the complement `target - nums[i]` in O(1)?',
      'Store each visited number and its index inside a `Map` as you iterate once.',
    ],
    starterCode: `function twoSum(nums, target) {
  // Return [indexA, indexB] where nums[indexA] + nums[indexB] === target
  
}`,
    solutionCode: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`,
    solutionExplanation:
      'Maintain a hash map mapping value -> index while scanning the array once. Before inserting `nums[i]`, check if `target - nums[i]` already exists in the map. This guarantees O(n) time and never reuses the same index.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    testCases: [
      { input: [[2, 7, 11, 15], 9], expected: [0, 1], displayInput: '[2, 7, 11, 15], 9', displayExpected: '[0, 1]' },
      { input: [[3, 2, 4], 6], expected: [1, 2], displayInput: '[3, 2, 4], 6', displayExpected: '[1, 2]' },
      { input: [[3, 3], 6], expected: [0, 1], displayInput: '[3, 3], 6', displayExpected: '[0, 1]' },
      { input: [[-4, 1, 9, 12], 5], expected: [0, 2], displayInput: '[-4, 1, 9, 12], 5', displayExpected: '[0, 2]' },
    ],
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    topic: 'Stacks',
    difficulty: 'Easy',
    xpReward: 10,
    functionName: 'isValid',
    statement:
      'Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is valid. Open brackets must be closed by the same type of brackets and in the correct nesting order.',
    constraints: ['1 <= s.length <= 10^4', 's consists only of bracket characters.'],
    examples: [
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
      { input: 's = "([{}])"', output: 'true' },
    ],
    hints: [
      'Push expected closing brackets onto a stack when encountering an opening bracket.',
      'At the end of the string, the stack must be completely empty.',
    ],
    starterCode: `function isValid(s) {
  // Return true if all brackets are properly matched and nested
  
}`,
    solutionCode: `function isValid(s) {
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const stack = [];
  for (const ch of s) {
    if (pairs[ch]) {
      stack.push(pairs[ch]);
    } else if (stack.pop() !== ch) {
      return false;
    }
  }
  return stack.length === 0;
}`,
    solutionExplanation:
      'Using a LIFO stack ensures the most recently opened bracket is always the first one closed. Pushing the expected closing delimiter simplifies comparison to a single equality check.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    testCases: [
      { input: ['()[]{}'], expected: true, displayInput: '"()[]{}"', displayExpected: 'true' },
      { input: ['(]'], expected: false, displayInput: '"(]"', displayExpected: 'false' },
      { input: ['([{}])'], expected: true, displayInput: '"([{}])"', displayExpected: 'true' },
      { input: ['(('], expected: false, displayInput: '"(("', displayExpected: 'false' },
    ],
  },
  {
    id: 'longest-substring-no-repeat',
    title: 'Longest Substring Without Repeating Characters',
    topic: 'Strings',
    difficulty: 'Medium',
    xpReward: 25,
    functionName: 'lengthOfLongestSubstring',
    statement:
      'Given a string `s`, find the length of the longest substring without duplicate characters.',
    constraints: ['0 <= s.length <= 5 * 10^4', 's consists of English letters, digits, symbols and spaces.'],
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with length 3.' },
      { input: 's = "bbbbb"', output: '1' },
      { input: 's = "pwwkew"', output: '3' },
    ],
    hints: [
      'Use a sliding window `[left, right]` with a map tracking each character’s last seen index.',
      'Only advance `left` forward (`left = Math.max(left, lastSeen + 1)`) so it never moves backward.',
    ],
    starterCode: `function lengthOfLongestSubstring(s) {
  // Return length of the longest substring with all unique characters
  
}`,
    solutionCode: `function lengthOfLongestSubstring(s) {
  const lastIndex = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (lastIndex.has(ch) && lastIndex.get(ch) >= left) {
      left = lastIndex.get(ch) + 1;
    }
    lastIndex.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    solutionExplanation:
      'Each character is visited once by the right pointer. Whenever a duplicate falls inside the active window (`>= left`), we jump `left` directly past its previous index.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(n, charset))',
    testCases: [
      { input: ['abcabcbb'], expected: 3, displayInput: '"abcabcbb"', displayExpected: '3' },
      { input: ['bbbbb'], expected: 1, displayInput: '"bbbbb"', displayExpected: '1' },
      { input: ['pwwkew'], expected: 3, displayInput: '"pwwkew"', displayExpected: '3' },
      { input: [''], expected: 0, displayInput: '""', displayExpected: '0' },
    ],
  },
  {
    id: 'top-k-frequent',
    title: 'Top K Frequent Elements',
    topic: 'Hashing',
    difficulty: 'Medium',
    xpReward: 25,
    functionName: 'topKFrequent',
    statement:
      'Given an integer array `nums` and an integer `k`, return the `k` most frequent elements sorted in descending order of frequency (break ties by smaller value).',
    constraints: ['1 <= nums.length <= 10^5', 'k is in the range [1, number of unique elements].'],
    examples: [
      { input: 'nums = [1, 1, 1, 2, 2, 3], k = 2', output: '[1, 2]' },
      { input: 'nums = [4, 4, 4, 4], k = 1', output: '[4]' },
    ],
    hints: [
      'Count element frequencies with a Map in O(n) time.',
      'Use frequency buckets of length `nums.length + 1` or sort unique keys by count.',
    ],
    starterCode: `function topKFrequent(nums, k) {
  // Return the k most frequent elements ordered by frequency descending
  
}`,
    solutionCode: `function topKFrequent(nums, k) {
  const counts = new Map();
  for (const n of nums) counts.set(n, (counts.get(n) || 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, k)
    .map(([num]) => num);
}`,
    solutionExplanation:
      'Counting with a hash map takes O(n) time. Ordering unique entries by frequency descending (with bucket sort for O(n) or heap/sort for O(u log u)) extracts the top k elements cleanly.',
    timeComplexity: 'O(n log u)',
    spaceComplexity: 'O(u)',
    testCases: [
      { input: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2], displayInput: '[1,1,1,2,2,3], 2', displayExpected: '[1, 2]' },
      { input: [[4, 4, 4, 4], 1], expected: [4], displayInput: '[4,4,4,4], 1', displayExpected: '[4]' },
      { input: [[5, 3, 1, 1, 1, 3, 73, 1], 2], expected: [1, 3], displayInput: '[5,3,1,1,1,3,73,1], 2', displayExpected: '[1, 3]' },
    ],
  },
  {
    id: 'merge-intervals',
    title: 'Merge Overlapping Intervals',
    topic: 'Sorting',
    difficulty: 'Medium',
    xpReward: 25,
    functionName: 'mergeIntervals',
    statement:
      'Given an array of intervals where `intervals[i] = [start_i, end_i]`, merge all overlapping intervals and return an array of the non-overlapping intervals that cover all the intervals in the input.',
    constraints: ['1 <= intervals.length <= 10^4', '0 <= start_i <= end_i <= 10^4'],
    examples: [
      { input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]' },
      { input: 'intervals = [[1,4],[4,5]]', output: '[[1,5]]' },
    ],
    hints: [
      'Sort intervals by start time first.',
      'Compare each interval’s start against the end of the last merged interval.',
    ],
    starterCode: `function mergeIntervals(intervals) {
  // Return merged non-overlapping intervals sorted by start
  
}`,
    solutionCode: `function mergeIntervals(intervals) {
  if (!intervals.length) return [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged = [sorted[0].slice()];
  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];
    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}`,
    solutionExplanation:
      'Sorting by start time ensures any intervals that can overlap are adjacent. A single linear pass merges overlapping intervals by extending the running maximum end bound.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    testCases: [
      {
        input: [[[1, 3], [2, 6], [8, 10], [15, 18]]],
        expected: [[1, 6], [8, 10], [15, 18]],
        displayInput: '[[1,3],[2,6],[8,10],[15,18]]',
        displayExpected: '[[1,6],[8,10],[15,18]]',
      },
      {
        input: [[[1, 4], [4, 5]]],
        expected: [[1, 5]],
        displayInput: '[[1,4],[4,5]]',
        displayExpected: '[[1,5]]',
      },
      {
        input: [[[5, 7], [1, 3], [2, 6]]],
        expected: [[1, 7]],
        displayInput: '[[5,7],[1,3],[2,6]]',
        displayExpected: '[[1,7]]',
      },
    ],
  },
  {
    id: 'binary-search-rotated',
    title: 'Search in Rotated Sorted Array',
    topic: 'Searching',
    difficulty: 'Medium',
    xpReward: 25,
    functionName: 'searchRotated',
    statement:
      'An integer array `nums` sorted in ascending order with distinct values was rotated at an unknown pivot index. Given `nums` and an integer `target`, return the index of `target` if it is in `nums`, or `-1` if it is not. Your solution must run in O(log n) time.',
    constraints: ['1 <= nums.length <= 5000', 'All values of nums are unique.'],
    examples: [
      { input: 'nums = [4,5,6,7,0,1,2], target = 0', output: '4' },
      { input: 'nums = [4,5,6,7,0,1,2], target = 3', output: '-1' },
    ],
    hints: [
      'At any midpoint `mid`, at least one half (`[left..mid]` or `[mid..right]`) is strictly sorted.',
      'Check whether `target` falls inside the sorted half to decide which side to discard.',
    ],
    starterCode: `function searchRotated(nums, target) {
  // Return index of target in O(log n) time, or -1 if absent
  
}`,
    solutionCode: `function searchRotated(nums, target) {
  let left = 0, right = nums.length - 1;
  while (left <= right) {
    const mid = (left + right) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[left] <= nums[mid]) {
      if (nums[left] <= target && target < nums[mid]) right = mid - 1;
      else left = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[right]) left = mid + 1;
      else right = mid - 1;
    }
  }
  return -1;
}`,
    solutionExplanation:
      'In a rotated sorted array, bisecting always leaves at least one sorted segment. Testing range membership on that sorted segment eliminates half the search space every iteration.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    testCases: [
      { input: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4, displayInput: '[4,5,6,7,0,1,2], 0', displayExpected: '4' },
      { input: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1, displayInput: '[4,5,6,7,0,1,2], 3', displayExpected: '-1' },
      { input: [[1], 1], expected: 0, displayInput: '[1], 1', displayExpected: '0' },
      { input: [[6, 7, 1, 2, 3, 4, 5], 7], expected: 1, displayInput: '[6,7,1,2,3,4,5], 7', displayExpected: '1' },
    ],
  },
  {
    id: 'binary-tree-level-order',
    title: 'Binary Tree Level Order Traversal',
    topic: 'Trees',
    difficulty: 'Medium',
    xpReward: 25,
    functionName: 'levelOrder',
    statement:
      'Given the root of a binary tree represented as `{ val, left, right }` (or `null`), return the level order traversal of its nodes’ values from left to right, level by level as a 2D array.',
    constraints: ['Number of nodes is in [0, 2000].', '-1000 <= Node.val <= 1000'],
    examples: [
      { input: 'root = { val: 3, left: { val: 9, left: null, right: null }, right: { val: 20, left: { val: 15, left: null, right: null }, right: { val: 7, left: null, right: null } } }', output: '[[3], [9, 20], [15, 7]]' },
    ],
    hints: [
      'Initialize a BFS queue with `[root]`.',
      'Before processing a level, capture `const size = queue.length` so you only dequeue nodes from the current depth.',
    ],
    starterCode: `function levelOrder(root) {
  // root is { val, left, right } | null
  // Return number[][] grouped by tree level
  
}`,
    solutionCode: `function levelOrder(root) {
  if (!root) return [];
  const result = [];
  const queue = [root];
  while (queue.length > 0) {
    const size = queue.length;
    const level = [];
    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      level.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    result.push(level);
  }
  return result;
}`,
    solutionExplanation:
      'Breadth-first search visits nodes in non-decreasing depth order. Recording the queue size at the start of each iteration cleanly separates nodes belonging to each level.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    testCases: [
      {
        input: [{ val: 3, left: { val: 9, left: null, right: null }, right: { val: 20, left: { val: 15, left: null, right: null }, right: { val: 7, left: null, right: null } } }],
        expected: [[3], [9, 20], [15, 7]],
        displayInput: 'Tree [3, 9, 20, null, null, 15, 7]',
        displayExpected: '[[3], [9, 20], [15, 7]]',
      },
      {
        input: [null],
        expected: [],
        displayInput: 'null',
        displayExpected: '[]',
      },
      {
        input: [{ val: 1, left: { val: 2, left: { val: 4, left: null, right: null }, right: null }, right: { val: 3, left: null, right: null } }],
        expected: [[1], [2, 3], [4]],
        displayInput: 'Tree [1, 2, 3, 4]',
        displayExpected: '[[1], [2, 3], [4]]',
      },
    ],
  },
  {
    id: 'number-of-islands',
    title: 'Number of Islands',
    topic: 'Graphs',
    difficulty: 'Medium',
    xpReward: 25,
    functionName: 'numIslands',
    statement:
      'Given an `m x n` 2D binary grid representing a map of `"1"`s (land) and `"0"`s (water), return the number of islands. An island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically.',
    constraints: ['1 <= m, n <= 300', 'grid[i][j] is "0" or "1".'],
    examples: [
      { input: 'grid = [["1","1","0"],["1","1","0"],["0","0","1"]]', output: '2' },
    ],
    hints: [
      'Iterate over every cell. Whenever you encounter an unvisited `"1"`, increment count and flood-fill its connected component.',
      'Mark visited land cells as `"0"` (or use a visited set) so each cell is processed at most once.',
    ],
    starterCode: `function numIslands(grid) {
  // grid is string[][] of "1" and "0"
  // Return total connected island components
  
}`,
    solutionCode: `function numIslands(grid) {
  if (!grid.length) return 0;
  const rows = grid.length, cols = grid[0].length;
  const copy = grid.map((r) => r.slice());
  let count = 0;

  function dfs(r, c) {
    if (r < 0 || c < 0 || r >= rows || c >= cols || copy[r][c] !== '1') return;
    copy[r][c] = '0';
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (copy[r][c] === '1') {
        count++;
        dfs(r, c);
      }
    }
  }
  return count;
}`,
    solutionExplanation:
      'Each grid cell is a vertex connected to its 4 orthogonal neighbors. Running DFS/BFS from every unvisited land cell sinks the entire component and counts distinct connected components in O(m * n).',
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(m * n)',
    testCases: [
      {
        input: [[['1', '1', '0'], ['1', '1', '0'], ['0', '0', '1']]],
        expected: 2,
        displayInput: '3x3 grid (2 islands)',
        displayExpected: '2',
      },
      {
        input: [[['1', '0', '1'], ['0', '1', '0'], ['1', '0', '1']]],
        expected: 5,
        displayInput: '3x3 checkerboard (5 islands)',
        displayExpected: '5',
      },
      {
        input: [[['0', '0'], ['0', '0']]],
        expected: 0,
        displayInput: '2x2 all water',
        displayExpected: '0',
      },
    ],
  },
  {
    id: 'coin-change',
    title: 'Coin Change (Minimum Coins)',
    topic: 'Dynamic Programming',
    difficulty: 'Medium',
    xpReward: 25,
    functionName: 'coinChange',
    statement:
      'You are given an integer array `coins` representing coin denominations and an integer `amount` representing a total amount of money. Return the fewest number of coins needed to make up that amount. If that amount cannot be made up by any combination of the coins, return `-1`.',
    constraints: ['1 <= coins.length <= 12', '1 <= coins[i] <= 2^31 - 1', '0 <= amount <= 10^4'],
    examples: [
      { input: 'coins = [1, 2, 5], amount = 11', output: '3', explanation: '11 = 5 + 5 + 1' },
      { input: 'coins = [2], amount = 3', output: '-1' },
    ],
    hints: [
      'Greedy picking the largest coin fails on cases like coins = [1, 3, 4], amount = 6.',
      'Build a bottom-up DP array where `dp[a]` stores the minimum coins needed to form sum `a`.',
    ],
    starterCode: `function coinChange(coins, amount) {
  // Return minimum coins to form amount, or -1 if impossible
  
}`,
    solutionCode: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (a - c >= 0) {
        dp[a] = Math.min(dp[a], dp[a - c] + 1);
      }
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    solutionExplanation:
      'Bottom-up dynamic programming solves every sub-amount from 1 to `amount` using the optimal substructure recurrence `dp[a] = min(dp[a - c] + 1)`.',
    timeComplexity: 'O(amount * coins.length)',
    spaceComplexity: 'O(amount)',
    testCases: [
      { input: [[1, 2, 5], 11], expected: 3, displayInput: '[1, 2, 5], 11', displayExpected: '3' },
      { input: [[2], 3], expected: -1, displayInput: '[2], 3', displayExpected: '-1' },
      { input: [[1, 3, 4], 6], expected: 2, displayInput: '[1, 3, 4], 6', displayExpected: '2' },
      { input: [[1], 0], expected: 0, displayInput: '[1], 0', displayExpected: '0' },
    ],
  },
  {
    id: 'lru-cache',
    title: 'Design LRU Cache Operations',
    topic: 'Queues',
    difficulty: 'Hard',
    xpReward: 50,
    functionName: 'runLruCache',
    statement:
      'Implement `runLruCache(capacity, operations)` simulating a Least Recently Used cache with O(1) `get` and `put` operations. Each operation is either `["put", key, value]` or `["get", key]`. Return an array of results for every `"get"` operation (`-1` if missing).',
    constraints: ['1 <= capacity <= 3000', 'Both get and put must run in O(1) average time.'],
    examples: [
      {
        input: 'capacity = 2, ops = [["put",1,1],["put",2,2],["get",1],["put",3,3],["get",2]]',
        output: '[1, -1]',
        explanation: 'Key 2 is evicted when key 3 is inserted because key 1 was recently accessed.',
      },
    ],
    hints: [
      'JavaScript `Map` preserves insertion order and supports O(1) `delete` and `set`.',
      'To refresh a key’s recency, delete it and re-insert it. To evict the LRU entry, remove `map.keys().next().value`.',
    ],
    starterCode: `function runLruCache(capacity, operations) {
  // Execute ["put", k, v] and ["get", k] operations
  // Return array of values returned by each "get" call
  
}`,
    solutionCode: `function runLruCache(capacity, operations) {
  const cache = new Map();
  const outputs = [];
  for (const op of operations) {
    if (op[0] === 'get') {
      const key = op[1];
      if (!cache.has(key)) {
        outputs.push(-1);
      } else {
        const val = cache.get(key);
        cache.delete(key);
        cache.set(key, val);
        outputs.push(val);
      }
    } else if (op[0] === 'put') {
      const [, key, val] = op;
      if (cache.has(key)) cache.delete(key);
      cache.set(key, val);
      if (cache.size > capacity) {
        const oldest = cache.keys().next().value;
        cache.delete(oldest);
      }
    }
  }
  return outputs;
}`,
    solutionExplanation:
      'Combining a hash table with an ordered doubly linked list (or JS Map insertion order) yields strict O(1) recency promotion and LRU eviction.',
    timeComplexity: 'O(1) per op',
    spaceComplexity: 'O(capacity)',
    testCases: [
      {
        input: [2, [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['get', 3]]],
        expected: [1, -1, 3],
        displayInput: 'cap=2, put(1,1), put(2,2), get(1), put(3,3), get(2), get(3)',
        displayExpected: '[1, -1, 3]',
      },
      {
        input: [1, [['put', 2, 10], ['get', 2], ['put', 3, 20], ['get', 2], ['get', 3]]],
        expected: [10, -1, 20],
        displayInput: 'cap=1, put(2,10), get(2), put(3,20), get(2), get(3)',
        displayExpected: '[10, -1, 20]',
      },
    ],
  },
  {
    id: 'kth-largest-heap',
    title: 'Kth Largest Element in an Array',
    topic: 'Heaps',
    difficulty: 'Medium',
    xpReward: 25,
    functionName: 'findKthLargest',
    statement:
      'Given an integer array `nums` and an integer `k`, return the `k`th largest element in the array (note: it is the kth largest in sorted order, not the kth distinct element).',
    constraints: ['1 <= k <= nums.length <= 10^5'],
    examples: [
      { input: 'nums = [3,2,1,5,6,4], k = 2', output: '5' },
      { input: 'nums = [3,2,3,1,2,4,5,5,6], k = 4', output: '4' },
    ],
    hints: [
      'A min-heap of size `k` retains the `k` largest elements in O(n log k) time.',
      'Quickselect solves this in O(n) average time by partitioning around a pivot.',
    ],
    starterCode: `function findKthLargest(nums, k) {
  // Return the kth largest element
  
}`,
    solutionCode: `function findKthLargest(nums, k) {
  const heap = [];
  const push = (val) => {
    heap.push(val);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p] <= heap[i]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let l = 2 * i + 1, r = 2 * i + 2, s = i;
        if (l < heap.length && heap[l] < heap[s]) s = l;
        if (r < heap.length && heap[r] < heap[s]) s = r;
        if (s === i) break;
        [heap[i], heap[s]] = [heap[s], heap[i]];
        i = s;
      }
    }
    return top;
  };
  for (const n of nums) {
    push(n);
    if (heap.length > k) pop();
  }
  return heap[0];
}`,
    solutionExplanation:
      'Maintaining a min-heap bounded at size `k` evicts smaller elements as you stream through `nums`, leaving the kth largest element at the root.',
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    testCases: [
      { input: [[3, 2, 1, 5, 6, 4], 2], expected: 5, displayInput: '[3,2,1,5,6,4], 2', displayExpected: '5' },
      { input: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4, displayInput: '[3,2,3,1,2,4,5,5,6], 4', displayExpected: '4' },
    ],
  },
  {
    id: 'subsets-backtracking',
    title: 'Generate Power Set (Subsets)',
    topic: 'Backtracking',
    difficulty: 'Medium',
    xpReward: 25,
    functionName: 'subsetsCountAndSorted',
    statement:
      'Given an array of unique integers `nums`, generate all possible subsets (the power set) sorted lexicographically by joined elements, or return the total subsets as an array of arrays sorted by length then element values.',
    constraints: ['1 <= nums.length <= 10', 'All numbers in nums are unique.'],
    examples: [
      { input: 'nums = [1, 2]', output: '[[], [1], [2], [1, 2]]' },
    ],
    hints: [
      'At each index, branch on two decisions: include `nums[i]` or exclude `nums[i]`.',
      'Copy the current path (`[...path]`) when recording a subset.',
    ],
    starterCode: `function subsetsCountAndSorted(nums) {
  // Return all subsets sorted by length asc, then lexicographically
  
}`,
    solutionCode: `function subsetsCountAndSorted(nums) {
  const sorted = [...nums].sort((a, b) => a - b);
  const res = [];
  function backtrack(start, path) {
    res.push([...path]);
    for (let i = start; i < sorted.length; i++) {
      path.push(sorted[i]);
      backtrack(i + 1, path);
      path.pop();
    }
  }
  backtrack(0, []);
  return res.sort((a, b) => {
    if (a.length !== b.length) return a.length - b.length;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return a[i] - b[i];
    }
    return 0;
  });
}`,
    solutionExplanation:
      'Backtracking builds the decision tree in O(n * 2^n) time by appending each element, recursing on remaining indices, and popping on return.',
    timeComplexity: 'O(n * 2^n)',
    spaceComplexity: 'O(n * 2^n)',
    testCases: [
      { input: [[1, 2]], expected: [[], [1], [2], [1, 2]], displayInput: '[1, 2]', displayExpected: '[[], [1], [2], [1, 2]]' },
      { input: [[3]], expected: [[], [3]], displayInput: '[3]', displayExpected: '[[], [3]]' },
    ],
  },
  {
    id: 'trapping-rain-water',
    title: 'Trapping Rain Water',
    topic: 'Greedy Algorithms',
    difficulty: 'Hard',
    xpReward: 50,
    functionName: 'trapWater',
    statement:
      'Given `n` non-negative integers representing an elevation map where the width of each bar is `1`, compute how much water it can trap after raining.',
    constraints: ['1 <= height.length <= 2 * 10^4', '0 <= height[i] <= 10^5'],
    examples: [
      { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6' },
      { input: 'height = [4,2,0,3,2,5]', output: '9' },
    ],
    hints: [
      'Water trapped at index `i` equals `min(maxLeft[i], maxRight[i]) - height[i]`.',
      'Use two inward pointers (`left`, `right`) with running `leftMax` and `rightMax` to achieve O(1) space.',
    ],
    starterCode: `function trapWater(height) {
  // Return total units of trapped rain water
  
}`,
    solutionCode: `function trapWater(height) {
  let left = 0, right = height.length - 1;
  let leftMax = 0, rightMax = 0, water = 0;
  while (left < right) {
    if (height[left] < height[right]) {
      leftMax = Math.max(leftMax, height[left]);
      water += leftMax - height[left];
      left++;
    } else {
      rightMax = Math.max(rightMax, height[right]);
      water += rightMax - height[right];
      right--;
    }
  }
  return water;
}`,
    solutionExplanation:
      'Because water level is bottlenecked by the shorter wall, advancing whichever side has the smaller current height guarantees the opposite side can always hold at least that much water.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    testCases: [
      { input: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6, displayInput: '[0,1,0,2,1,0,1,3,2,1,2,1]', displayExpected: '6' },
      { input: [[4, 2, 0, 3, 2, 5]], expected: 9, displayInput: '[4,2,0,3,2,5]', displayExpected: '9' },
      { input: [[2, 0, 2]], expected: 2, displayInput: '[2,0,2]', displayExpected: '2' },
    ],
  },
];
