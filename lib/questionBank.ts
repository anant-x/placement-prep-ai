import type { InterviewDifficulty, InterviewQuestion, Track } from "@/lib/types";

type RawQuestion = {
  text: string;
  topic: string;
};

const rawQuestionBank = {
  dsa: {
    service: [
      {
        text: "Coding task: Write a function that returns the second largest distinct number in an integer array. Example: [12, 35, 1, 10, 34, 1] should return 34. If there are fewer than two distinct values, explain what you would return.",
        topic: "Coding - Arrays"
      },
      {
        text: "Given an integer array that may contain duplicates, find the second largest distinct element. Explain the edge cases.",
        topic: "Arrays"
      },
      {
        text: "Coding task: Given a string, return the first non-repeating character and its index. Example: \"swiss\" should return 'w' at index 1. Explain the data structure you choose.",
        topic: "Coding - Strings"
      },
      {
        text: "Coding task: Given two sorted arrays, merge them into a new sorted array without using a library sort. Example: [1, 3, 5] and [2, 4] should become [1, 2, 3, 4, 5].",
        topic: "Coding - Two Pointers"
      },
      {
        text: "Coding task: Check whether brackets are balanced for characters (), {}, and []. Example: \"{[()]}\" is valid, but \"{[(])}\" is not. Walk me through your stack operations.",
        topic: "Coding - Stack"
      },
      {
        text: "Coding task: Move all zeroes to the end of an array while keeping the order of the non-zero elements. Example: [0, 1, 0, 3, 12] should become [1, 3, 12, 0, 0].",
        topic: "Coding - Arrays"
      },
      {
        text: "Reverse a singly linked list iteratively and describe the time and space complexity.",
        topic: "Linked Lists"
      },
      {
        text: "Check whether a string of brackets is valid using a stack.",
        topic: "Stacks"
      },
      {
        text: "Merge two sorted arrays into one sorted array without using a library sort.",
        topic: "Arrays"
      },
      {
        text: "Find the first non-repeating character in a string and return its index.",
        topic: "Strings"
      },
      {
        text: "Implement binary search on a sorted array and mention when it returns -1.",
        topic: "Searching"
      },
      {
        text: "Solve two-sum for an unsorted array using a hash map.",
        topic: "Hashing"
      },
      {
        text: "Remove duplicates from a sorted array in place and return the new length.",
        topic: "Arrays"
      },
      {
        text: "An array contains numbers from 1 to n with one number missing. Find the missing number.",
        topic: "Math"
      },
      {
        text: "Rotate an array to the right by k positions. Explain how to handle k greater than the array length.",
        topic: "Arrays"
      },
      {
        text: "Check whether a string is a palindrome after ignoring case and spaces.",
        topic: "Strings"
      },
      {
        text: "Detect whether a singly linked list has a cycle.",
        topic: "Linked Lists"
      },
      {
        text: "Implement a queue using two stacks and explain amortized complexity.",
        topic: "Stacks and Queues"
      },
      {
        text: "Implement a stack using one or two queues.",
        topic: "Stacks and Queues"
      },
      {
        text: "Print the level order traversal of a binary tree.",
        topic: "Trees"
      },
      {
        text: "Find the height of a binary tree recursively.",
        topic: "Trees"
      },
      {
        text: "Count the number of leaf nodes in a binary tree.",
        topic: "Trees"
      },
      {
        text: "Find the intersection of two sorted arrays and avoid duplicate output values.",
        topic: "Two Pointers"
      },
      {
        text: "Explain insertion sort and write pseudocode for it.",
        topic: "Sorting"
      },
      {
        text: "Find the maximum sum contiguous subarray using Kadane's algorithm.",
        topic: "Dynamic Programming"
      },
      {
        text: "Move all zeroes in an array to the end while preserving the order of non-zero elements.",
        topic: "Arrays"
      },
      {
        text: "Find the duplicate number in an array where exactly one value is repeated.",
        topic: "Hashing"
      },
      {
        text: "Design a stack that can return the minimum element in O(1) time.",
        topic: "Stacks"
      },
      {
        text: "Print a matrix in spiral order.",
        topic: "Matrix"
      },
      {
        text: "Given a sorted array, find the first and last position of a target value.",
        topic: "Binary Search"
      }
    ],
    product: [
      {
        text: "Coding task: Given an array of integers, return the length of the longest subarray with sum k. Include negative numbers in your reasoning. Example: nums = [1, -1, 5, -2, 3], k = 3 returns 4.",
        topic: "Coding - Prefix Sum"
      },
      {
        text: "Find the length of the longest substring without repeating characters. Explain the sliding window invariant.",
        topic: "Sliding Window"
      },
      {
        text: "Coding task: Implement an LRU cache with get and put in O(1). Tell me what data structures you will combine before writing code.",
        topic: "Coding - Design"
      },
      {
        text: "Coding task: Given a grid of '1's and '0's, count islands using BFS or DFS. Example: a connected block of vertical/horizontal '1's counts as one island.",
        topic: "Coding - Graphs"
      },
      {
        text: "Coding task: Given intervals like [[1,3],[2,6],[8,10]], merge overlapping intervals. First tell me how you sort them, then code the merge step.",
        topic: "Coding - Intervals"
      },
      {
        text: "Coding task: Return the top k frequent elements from an array. Compare a heap solution with a bucket-frequency solution.",
        topic: "Coding - Heaps and Hashing"
      },
      {
        text: "Return all unique triplets in an array that sum to zero. Discuss duplicate handling.",
        topic: "Two Pointers"
      },
      {
        text: "Count the number of subarrays whose sum equals k, including arrays with negative values.",
        topic: "Prefix Sum"
      },
      {
        text: "Find the minimum window substring that contains all characters of another string.",
        topic: "Sliding Window"
      },
      {
        text: "Find the kth largest element in an unsorted array and compare heap vs quickselect.",
        topic: "Heaps"
      },
      {
        text: "Merge overlapping intervals and explain the sorting step.",
        topic: "Intervals"
      },
      {
        text: "Return the top k frequent elements from an array.",
        topic: "Heaps and Hashing"
      },
      {
        text: "Design an LRU cache with get and put in O(1) time.",
        topic: "Design"
      },
      {
        text: "Given a dictionary of words, decide if a string can be segmented into valid words.",
        topic: "Dynamic Programming"
      },
      {
        text: "Find the minimum number of coins needed to make an amount, or return -1 if impossible.",
        topic: "Dynamic Programming"
      },
      {
        text: "Find the length of the longest increasing subsequence and explain the O(n log n) idea.",
        topic: "Dynamic Programming"
      },
      {
        text: "Count the number of islands in a grid using BFS or DFS.",
        topic: "Graphs"
      },
      {
        text: "Detect if all courses can be completed given prerequisite pairs.",
        topic: "Graphs"
      },
      {
        text: "Find the lowest common ancestor of two nodes in a binary tree.",
        topic: "Trees"
      },
      {
        text: "Serialize and deserialize a binary tree using level order traversal.",
        topic: "Trees"
      },
      {
        text: "Find the next greater element for each element in an array.",
        topic: "Monotonic Stack"
      },
      {
        text: "Compute the maximum value in every sliding window of size k.",
        topic: "Deque"
      },
      {
        text: "Search for a target in a rotated sorted array without duplicates.",
        topic: "Binary Search"
      },
      {
        text: "Implement a trie with insert, search, and startsWith.",
        topic: "Trie"
      },
      {
        text: "Find shortest paths from one source in a weighted graph with non-negative weights.",
        topic: "Graphs"
      },
      {
        text: "Use union find to detect a cycle in an undirected graph.",
        topic: "Disjoint Set Union"
      },
      {
        text: "Maintain the median of a stream of numbers using two heaps.",
        topic: "Heaps"
      },
      {
        text: "Clone an undirected graph where each node has a list of neighbors.",
        topic: "Graphs"
      },
      {
        text: "Find the diameter of a binary tree and explain why the answer may not pass through the root.",
        topic: "Trees"
      },
      {
        text: "Given an array of heights, find how much rain water can be trapped.",
        topic: "Two Pointers"
      }
    ]
  },
  "cs-fundamentals": {
    service: [
      {
        text: "Explain the four pillars of OOP with a short Java or C++ example for each.",
        topic: "OOPs"
      },
      {
        text: "What is the difference between method overloading and method overriding?",
        topic: "OOPs"
      },
      {
        text: "Explain abstraction and encapsulation using a student management system example.",
        topic: "OOPs"
      },
      {
        text: "What are constructors, and how are default and parameterized constructors different?",
        topic: "OOPs"
      },
      {
        text: "What is the difference between an abstract class and an interface?",
        topic: "OOPs"
      },
      {
        text: "Define primary key, foreign key, and candidate key with examples.",
        topic: "DBMS"
      },
      {
        text: "Explain normalization up to 3NF and why it is useful.",
        topic: "DBMS"
      },
      {
        text: "What is the difference between INNER JOIN, LEFT JOIN, and RIGHT JOIN?",
        topic: "DBMS"
      },
      {
        text: "Explain ACID properties of a database transaction.",
        topic: "DBMS"
      },
      {
        text: "What is an index in a database, and how can it improve query performance?",
        topic: "DBMS"
      },
      {
        text: "What is the difference between a process and a thread?",
        topic: "Operating Systems"
      },
      {
        text: "Explain deadlock and list the four necessary conditions for it.",
        topic: "Operating Systems"
      },
      {
        text: "What is a semaphore, and how is it different from a mutex?",
        topic: "Operating Systems"
      },
      {
        text: "What is virtual memory, and why do operating systems use it?",
        topic: "Operating Systems"
      },
      {
        text: "Explain paging and page faults in simple terms.",
        topic: "Operating Systems"
      },
      {
        text: "What is context switching, and why is it not free?",
        topic: "Operating Systems"
      },
      {
        text: "Explain the OSI model layers and give one example protocol at relevant layers.",
        topic: "Computer Networks"
      },
      {
        text: "What is the difference between TCP and UDP?",
        topic: "Computer Networks"
      },
      {
        text: "What happens when you type a website URL in the browser and press Enter?",
        topic: "Computer Networks"
      },
      {
        text: "What is DNS, and why is it needed?",
        topic: "Computer Networks"
      },
      {
        text: "Explain HTTP GET, POST, PUT, and DELETE methods.",
        topic: "Computer Networks"
      },
      {
        text: "What is the difference between an IP address and a MAC address?",
        topic: "Computer Networks"
      },
      {
        text: "What is HTTPS, and how is it safer than HTTP?",
        topic: "Computer Networks"
      },
      {
        text: "What is the difference between a compiler and an interpreter?",
        topic: "Programming Basics"
      },
      {
        text: "Explain call by value and call by reference with an example.",
        topic: "Programming Basics"
      }
    ],
    product: [
      {
        text: "A SQL query is slow on a table with 10 million rows. How would you investigate and improve it?",
        topic: "DBMS"
      },
      {
        text: "Explain database transaction isolation levels and give one anomaly each level tries to prevent.",
        topic: "DBMS"
      },
      {
        text: "When would you denormalize a database table, and what risks does it introduce?",
        topic: "DBMS"
      },
      {
        text: "Why are B-trees commonly used for database indexes instead of simple binary search trees?",
        topic: "DBMS"
      },
      {
        text: "Design a schema for student course registration and mention keys and constraints.",
        topic: "DBMS"
      },
      {
        text: "How would you prevent two users from booking the last available seat at the same time?",
        topic: "DBMS"
      },
      {
        text: "Explain SOLID principles briefly and pick one principle you have used in a project.",
        topic: "OOPs"
      },
      {
        text: "In Java, why should equals and hashCode be consistent when objects are stored in HashMap?",
        topic: "OOPs"
      },
      {
        text: "How would you model a payment system using interfaces and classes?",
        topic: "OOPs"
      },
      {
        text: "Explain race conditions with a shared counter example and how to fix them.",
        topic: "Operating Systems"
      },
      {
        text: "Compare threads, processes, and async tasks in the context of a web server.",
        topic: "Operating Systems"
      },
      {
        text: "What is thrashing in virtual memory, and how can an operating system reduce it?",
        topic: "Operating Systems"
      },
      {
        text: "How do CPU scheduling choices affect latency and throughput?",
        topic: "Operating Systems"
      },
      {
        text: "Explain producer-consumer using semaphores or condition variables.",
        topic: "Operating Systems"
      },
      {
        text: "What is a memory leak, and how would you detect one in a long-running service?",
        topic: "Operating Systems"
      },
      {
        text: "Walk through the exact network steps from entering a URL to receiving the first byte of HTML.",
        topic: "Computer Networks"
      },
      {
        text: "How does TCP ensure reliable delivery, and what is the role of acknowledgements?",
        topic: "Computer Networks"
      },
      {
        text: "Compare HTTP polling, long polling, Server-Sent Events, and WebSockets.",
        topic: "Computer Networks"
      },
      {
        text: "What happens in a TLS handshake at a high level?",
        topic: "Computer Networks"
      },
      {
        text: "Explain NAT and why private IP ranges are useful.",
        topic: "Computer Networks"
      },
      {
        text: "How would you design idempotent APIs for payment retries?",
        topic: "System Basics"
      },
      {
        text: "Explain CAP theorem using a college attendance app example.",
        topic: "System Basics"
      },
      {
        text: "What is caching, and how can stale data create bugs?",
        topic: "System Basics"
      },
      {
        text: "How does a load balancer help a backend service, and what can still fail?",
        topic: "System Basics"
      },
      {
        text: "When would you use a message queue between two services?",
        topic: "System Basics"
      }
    ]
  },
  "hr-behavioral": {
    service: [
      {
        text: "Tell me about yourself in about one minute for a campus placement interview.",
        topic: "Introduction"
      },
      {
        text: "Why do you want to join a service-based IT company after graduation?",
        topic: "Motivation"
      },
      {
        text: "Are you comfortable relocating to cities like Bengaluru, Pune, Chennai, Hyderabad, or Noida?",
        topic: "Relocation"
      },
      {
        text: "How would you respond if the role starts with training, support, testing, or maintenance work?",
        topic: "Role Fit"
      },
      {
        text: "What are your salary expectations for an entry-level campus offer?",
        topic: "CTC"
      },
      {
        text: "If there is a service agreement or training bond, how would you evaluate it?",
        topic: "Offer Terms"
      },
      {
        text: "Explain your final-year project to a non-technical HR interviewer.",
        topic: "Project Communication"
      },
      {
        text: "Describe a time you worked in a team during a college project.",
        topic: "Teamwork"
      },
      {
        text: "Tell me about a conflict with a teammate and how you handled it.",
        topic: "Conflict"
      },
      {
        text: "Describe a time you missed a deadline or almost missed one. What changed after that?",
        topic: "Accountability"
      },
      {
        text: "What is one strength that will help you during corporate training?",
        topic: "Self Awareness"
      },
      {
        text: "What is one weakness you are actively working on?",
        topic: "Self Awareness"
      },
      {
        text: "Why should we hire you over another fresher from your campus?",
        topic: "Value Proposition"
      },
      {
        text: "Where do you see yourself two years after joining?",
        topic: "Career Goals"
      },
      {
        text: "How do you learn a new technology when your project requires it quickly?",
        topic: "Learning Ability"
      },
      {
        text: "Tell me about a time you received feedback from a teacher, senior, or teammate.",
        topic: "Feedback"
      },
      {
        text: "How would you handle night shifts or client calls across time zones if the project needs it?",
        topic: "Flexibility"
      },
      {
        text: "If you have a low CGPA, gap, or backlog history, how would you explain it professionally?",
        topic: "Academic Context"
      },
      {
        text: "What would you do if you were assigned to a technology stack you did not prefer?",
        topic: "Adaptability"
      },
      {
        text: "Describe a leadership moment from college, club work, volunteering, or a project.",
        topic: "Leadership"
      },
      {
        text: "How do you manage pressure during exams, deadlines, or placement season?",
        topic: "Stress Management"
      },
      {
        text: "If you get another offer with a higher CTC, how would you decide?",
        topic: "Decision Making"
      },
      {
        text: "How comfortable are you with written and spoken English in client communication?",
        topic: "Communication"
      },
      {
        text: "A client is upset about a delay. As a fresher on the team, how would you respond?",
        topic: "Client Handling"
      },
      {
        text: "Do you have any questions for us about training, role allocation, or growth?",
        topic: "Closing"
      }
    ],
    product: [
      {
        text: "Tell me about yourself with emphasis on projects, ownership, and why product engineering interests you.",
        topic: "Introduction"
      },
      {
        text: "Pick one app you use often. What is one product improvement you would suggest and why?",
        topic: "Product Thinking"
      },
      {
        text: "Deep dive into your strongest project: what problem did it solve, and what did you personally build?",
        topic: "Project Ownership"
      },
      {
        text: "Describe a technical decision in a project where you considered tradeoffs.",
        topic: "Technical Judgment"
      },
      {
        text: "Tell me about a time you had to work with unclear requirements.",
        topic: "Ambiguity"
      },
      {
        text: "Why do you prefer a product-based company over a service-based company at this stage?",
        topic: "Motivation"
      },
      {
        text: "How would you handle feedback that your project design is over-engineered?",
        topic: "Feedback"
      },
      {
        text: "Describe a bug that was hard to debug and how you narrowed it down.",
        topic: "Problem Solving"
      },
      {
        text: "What would you do if a senior engineer strongly disagreed with your approach?",
        topic: "Collaboration"
      },
      {
        text: "How do you prioritize between shipping faster and improving code quality?",
        topic: "Execution"
      },
      {
        text: "Give an example of using data, logs, or user feedback to make a decision.",
        topic: "Data Awareness"
      },
      {
        text: "What does user empathy mean to you as a fresher engineer?",
        topic: "Product Mindset"
      },
      {
        text: "Are you comfortable with startup-like pace, changing priorities, and direct ownership?",
        topic: "Work Style"
      },
      {
        text: "What are your CTC expectations, and how would you discuss them without sounding rigid?",
        topic: "CTC"
      },
      {
        text: "Are you open to relocation or hybrid work if the product team is based in Bengaluru, Hyderabad, Pune, or Gurgaon?",
        topic: "Relocation"
      },
      {
        text: "Describe an internship, open-source contribution, hackathon, or self-built project that shows initiative.",
        topic: "Initiative"
      },
      {
        text: "How would you learn a new framework in one week for a production task?",
        topic: "Learning Ability"
      },
      {
        text: "Tell me about a time you failed at a project or feature. What did you change afterward?",
        topic: "Resilience"
      },
      {
        text: "If a feature you shipped caused a user-facing issue, what would you do first?",
        topic: "Ownership"
      },
      {
        text: "How would you explain a technical project to a product manager or founder?",
        topic: "Communication"
      },
      {
        text: "What is one product or engineering blog, channel, or community you follow, and what did you learn recently?",
        topic: "Curiosity"
      },
      {
        text: "Where do you want your engineering skills to be two years from now?",
        topic: "Career Goals"
      },
      {
        text: "How would you handle a privacy concern in a feature that collects user data?",
        topic: "Ethics"
      },
      {
        text: "If you had multiple offers, how would you choose between brand, role, learning, CTC, and location?",
        topic: "Decision Making"
      },
      {
        text: "What questions would you ask the product team before accepting an offer?",
        topic: "Closing"
      }
    ]
  }
} satisfies Record<Track, Record<InterviewDifficulty, RawQuestion[]>>;

function withIds(
  track: Track,
  difficulty: InterviewDifficulty,
  questions: RawQuestion[]
): InterviewQuestion[] {
  return questions.map((question, index) => ({
    id: `${track}-${difficulty}-${String(index + 1).padStart(2, "0")}`,
    track,
    difficulty,
    ...question,
    text: humanizeQuestionText(track, difficulty, question, index)
  }));
}

function humanizeQuestionText(
  track: Track,
  difficulty: InterviewDifficulty,
  question: RawQuestion,
  index: number
) {
  if (track === "dsa") {
    const openers =
      difficulty === "product"
        ? [
            "Let's do this like a product-company coding round. Take a minute to think out loud before you code.",
            "I'll give you a coding problem now. Start with the approach, then move to code.",
            "Imagine this is on a shared editor. Explain your invariant first, then write the solution."
          ]
        : [
            "Let's try a campus coding question. Don't rush into code; first tell me your approach.",
            "I'll ask this like a technical panel would. Explain the idea, then write code or clear pseudocode.",
            "Here is a practical coding question. Walk me through edge cases before you finalize the solution."
          ];

    return [
      `${openers[index % openers.length]}`,
      question.text,
      "After your solution, mention time complexity, space complexity, and one edge case you tested."
    ].join("\n\n");
  }

  if (track === "cs-fundamentals") {
    const openers =
      difficulty === "product"
        ? [
            "Let me make this practical rather than definition-only.",
            "I'll ask this as a scenario question, the way a senior engineer might.",
            "Think of this from a real system angle before giving the textbook answer."
          ]
        : [
            "Let's keep this like a fresher technical round.",
            "I'll ask a fundamentals question now; answer with one example if you can.",
            "Give me the concept first, then a simple college-project example."
          ];

    return `${openers[index % openers.length]}\n\n${question.text}`;
  }

  const hrOpeners =
    difficulty === "product"
      ? [
          "I'll ask this like a founder or product-engineering manager might.",
          "Answer this naturally, as if we are in the final culture-fit round.",
          "Take this as a real HR-plus-manager question; be specific, not rehearsed."
        ]
      : [
          "I'll ask this like a campus HR round.",
          "Answer this naturally, like you are speaking to an interviewer across the table.",
          "Keep this concise and honest, the way you would in a real placement interview."
        ];

  return `${hrOpeners[index % hrOpeners.length]}\n\n${question.text}`;
}

export const questionBank: Record<
  Track,
  Record<InterviewDifficulty, InterviewQuestion[]>
> = {
  dsa: {
    service: withIds("dsa", "service", rawQuestionBank.dsa.service),
    product: withIds("dsa", "product", rawQuestionBank.dsa.product)
  },
  "cs-fundamentals": {
    service: withIds(
      "cs-fundamentals",
      "service",
      rawQuestionBank["cs-fundamentals"].service
    ),
    product: withIds(
      "cs-fundamentals",
      "product",
      rawQuestionBank["cs-fundamentals"].product
    )
  },
  "hr-behavioral": {
    service: withIds(
      "hr-behavioral",
      "service",
      rawQuestionBank["hr-behavioral"].service
    ),
    product: withIds(
      "hr-behavioral",
      "product",
      rawQuestionBank["hr-behavioral"].product
    )
  }
};

export function getQuestionsFor(
  track: Track,
  difficulty: InterviewDifficulty
): InterviewQuestion[] {
  return questionBank[track][difficulty];
}

export function pickUnseenQuestion(
  track: Track,
  difficulty: InterviewDifficulty,
  seenQuestionIds: string[],
  preferredTopics: string[] = []
): InterviewQuestion | null {
  const seen = new Set(seenQuestionIds);
  const unseen = getQuestionsFor(track, difficulty).filter(
    (question) => !seen.has(question.id)
  );

  if (unseen.length === 0) {
    return null;
  }

  const normalizedPreferences = preferredTopics.map((topic) =>
    topic.toLowerCase().replace(/[^a-z0-9]/g, "")
  );
  const preferred = unseen.filter((question) => {
    const normalizedTopic = question.topic
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    return normalizedPreferences.some(
      (topic) => normalizedTopic.includes(topic) || topic.includes(normalizedTopic)
    );
  });
  const pool = preferred.length > 0 ? preferred : unseen;

  return pool[Math.floor(Math.random() * pool.length)];
}
