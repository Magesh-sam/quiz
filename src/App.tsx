import { useState, useEffect } from 'react';
import type { question } from './types/quiz';
import { shuffleInPlace } from './lib/util.js';

function App() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [qIndex, setQIndex] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchQuestions = async () => {
      setIsLoading(true);

      try {
        const res = await fetch(
          'https://opentdb.com/api.php?amount=15&category=27&difficulty=easy&type=multiple',
          { signal: controller.signal }
        );

        if (!res.ok) throw new Error("Failed to fetch questions");

        const data = await res.json();

        const processed = data.results.map((q: question) => ({
          ...q,
          shuffledAnswers: shuffleInPlace([
            q.correct_answer,
            ...q.incorrect_answers
          ])
        }));

        setQuestions(processed);

      } catch (e: any) {
        if (e.name !== "AbortError") {
          setError(e instanceof Error ? e.message : String(e));
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuestions();

    return () => controller.abort();
  }, []);

  const handleSelect = (index: number, answer: string) => {
    setUserAnswers(prev => ({
      ...prev,
      [index]: answer
    }));
  };

  const calculateScore = () => {
    return questions.reduce((score, q, index) => {
      return userAnswers[index] === q.correct_answer
        ? score + 1
        : score;
    }, 0);
  };

  const allAnswered = questions.every(
    (_, index) => userAnswers[index]
  );


  if (isLoading) {
    return (
      <div className="flex justify-center p-10 text-xl font-bold">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-10 text-red-600 font-bold">
        Error: {error}
      </div>
    );
  }

  if (!isLoading && !questions.length) {
    return <div className="p-10">No questions found</div>;
  }


  return (
    <main className=" mx-20 p-6 bg-blue-50 min-h-screen">

      <h1 className="text-3xl font-bold text-center mb-8">
        Quiz App
      </h1>


      {!showResults && (
        <>

          <fieldset className="mb-6 p-6 bg-white rounded-lg shadow-sm border border-gray-200">

            <legend
              className="text-lg font-semibold mb-4"
              dangerouslySetInnerHTML={{
                __html:(qIndex+1)+") " + questions[qIndex].question
              }}
            />


            <div className="space-y-3">

              {questions[qIndex].shuffledAnswers.map(
                (answer: string) => (

                <label
                  key={answer}
                  className="flex items-center p-3 rounded border border-gray-100 hover:bg-blue-200 cursor-pointer"
                >

                  <input
                    type="radio"
                    name={`question-${qIndex}`}
                    checked={userAnswers[qIndex] === answer}
                    onChange={() =>
                      handleSelect(qIndex, answer)
                    }
                  />

                  <span
                    className="ml-3"
                    dangerouslySetInnerHTML={{
                      __html: answer
                    }}
                  />

                </label>
              ))}

            </div>


            <div className="flex justify-between mt-6">

              <button
                disabled={qIndex === 0}
                onClick={() =>
                  setQIndex(prev => prev - 1)
                }
                className="px-3 py-2 bg-blue-600 text-white font-bold rounded-lg disabled:bg-gray-400"
              >
                Prev
              </button>


              <button
                disabled={
                  !userAnswers[qIndex] ||
                  qIndex === questions.length - 1
                }
                onClick={() =>
                  setQIndex(prev => prev + 1)
                }
                className="px-3 py-2 bg-blue-600 text-white font-bold rounded-lg disabled:bg-gray-400"
              >
                Next
              </button>

            </div>

          </fieldset>


          <button
            disabled={!allAnswered}
            onClick={() => setShowResults(true)}
            className={`w-full py-3 rounded-lg font-bold ${
              allAnswered
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-gray-400 text-gray-200 cursor-not-allowed"
            }`}
          >
            Submit Quiz
          </button>

        </>
      )}



      {showResults && (

        <section className="mt-8 p-6 bg-blue-100 rounded-lg text-center border-2 border-blue-200">

          <h2 className="text-2xl font-bold text-blue-800">
            Final Score: {calculateScore()} / {questions.length}
          </h2>
        <button onClick={()=>location.reload()} className="px-3 py-2 mt-3 bg-blue-600 text-white font-bold rounded-lg ">Reset</button>
        </section>

      )}

    </main>
  );
}

export default App;