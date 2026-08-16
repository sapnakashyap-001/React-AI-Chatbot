import ReactMarkdown from "react-markdown";

const Answers = ({ ans }) => {
  return (
    <div className="text-zinc-300 leading-7 max-w-3xl">

      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <h1 className="text-white text-xl font-bold mt-4 mb-3">
              {children}
            </h1>
          ),

          h2: ({ children }) => (
            <h2 className="text-white text-lg font-bold mt-4 mb-2">
              {children}
            </h2>
          ),

          h3: ({ children }) => (
            <h3 className="text-white font-semibold mt-3 mb-2">
              {children}
            </h3>
          ),

          p: ({ children }) => (
            <p className="mb-3">
              {children}
            </p>
          ),

          ul: ({ children }) => (
            <ul className="list-disc ml-6 mb-3">
              {children}
            </ul>
          ),

          ol: ({ children }) => (
            <ol className="list-decimal ml-6 mb-3">
              {children}
            </ol>
          ),

          li: ({ children }) => (
            <li className="mb-1">
              {children}
            </li>
          ),

          strong: ({ children }) => (
            <strong className="text-white font-bold">
              {children}
            </strong>
          ),

          pre: ({ children }) => (
            <pre className="bg-zinc-950 p-4 rounded-lg overflow-x-auto my-3">
              {children}
            </pre>
          ),

          code: ({ children }) => (
            <code className="bg-zinc-800 px-1 rounded">
              {children}
            </code>
          ),
        }}
      >
        {ans}
      </ReactMarkdown>

    </div>
  );
};

export default Answers;