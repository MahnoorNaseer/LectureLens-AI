import { LectureData } from "./types";

export const SAMPLE_LECTURES: LectureData[] = [
  {
    id: "sample-1",
    fileName: "Machine_Learning_And_Neural_Networks.mp3",
    fileSize: "24.5 MB",
    timestamp: Date.now() - 3600000 * 2, // 2 hours ago
    transcript: `Welcome everyone to Computer Science 401. Today, we are starting our journey into Machine Learning and Deep Neural Networks. Specifically, we'll talk about the fundamental building blocks—starting with the concept of a Perceptron.

A Perceptron is the simplest form of a neural network unit. It was invented in 1957 by Frank Rosenblatt. It takes several binary inputs, x1, x2, and so on, multiplies them by corresponding weights, w1, w2, and sums them up. If the weighted sum exceeds a certain threshold, the perceptron outputs a one; otherwise, it outputs a zero.

However, single-layer perceptrons can only learn linearly separable patterns. Do you remember the infamous XOR problem? In 1969, Marvin Minsky and Seymour Papert proved that a single perceptron could not compute the XOR function, which led to a winter in neural network research.

To solve complex non-linear problems, we need Multi-Layer Perceptrons or MLPs, which have one or more hidden layers between the input and output. But to train these, we need activation functions that are non-linear. Popular activation functions include the Sigmoid, which squashes values between 0 and 1, and the Rectified Linear Unit or ReLU, which is f(x) equals the maximum of 0 and x. ReLU is highly efficient and helps prevent the vanishing gradient problem, which is where gradients become extremely small during training, stopping the weights from updating.

So, how do we train these networks? We use an algorithm called Backpropagation, alongside an optimization method called Gradient Descent. Backpropagation works by calculating the gradient of the loss function with respect to each weight using the chain rule from calculus. We propagate the error backwards from the output layer to the input layer. Then, Gradient Descent updates the weights in the direction of the steepest decrease in loss. The size of the steps we take is controlled by the learning rate. If the learning rate is too large, the training might overshoot and diverge. If it's too small, training will take forever.

Next lecture, we will dive into Convolutional Neural Networks for image processing. Thank you all!`,
    summary: "This computer science lecture introduces the core foundations of machine learning and deep learning, focusing on neural network architecture. It traces the history of neural networks from the basic 1957 Perceptron model to multi-layer architectures, explaining how non-linear activation functions like ReLU and Sigmoid enable networks to resolve complex, non-linear classification problems. Finally, it unpacks the backpropagation algorithm, gradient descent optimization, and the critical role of learning rates in training.",
    keyTakeaways: [
      "The Perceptron is the foundational single-unit neural network model, but it is limited to linearly separable data and cannot compute XOR.",
      "Multi-Layer Perceptrons (MLPs) overcome linear limitations by introducing hidden layers paired with non-linear activation functions.",
      "ReLU (Rectified Linear Unit) is the preferred activation function for hidden layers because it is computationally simple and alleviates vanishing gradients.",
      "Backpropagation uses the chain rule of calculus to calculate errors backwards, enabling Gradient Descent to adjust weights effectively.",
      "The learning rate determines weight adjustment step sizes; improper rates can lead to slow training or divergent model behavior."
    ],
    topics: [
      "Perceptron",
      "XOR Problem",
      "Activation Functions",
      "ReLU vs. Sigmoid",
      "Backpropagation",
      "Gradient Descent",
      "Vanishing Gradient",
      "Learning Rate"
    ],
    qa: [
      {
        q: "Why was the XOR problem a major hurdle in neural network history?",
        a: "The XOR (exclusive OR) function represents a non-linearly separable classification problem. In 1969, Minsky and Papert proved mathematically that a single-layer perceptron could not learn non-linear functions. This revelation caused funding and interest in neural networks to freeze for over a decade, a period known as the first AI Winter."
      },
      {
        q: "What is the primary difference between Sigmoid and ReLU activation functions?",
        a: "The Sigmoid function squashes any input value into a range between 0 and 1, which is useful for probability-based outputs but suffers from saturation, causing vanishing gradients for large inputs. In contrast, ReLU (Rectified Linear Unit) outputs the input directly if positive, and zero otherwise. ReLU is computationally efficient and has constant gradients for positive inputs, which speeds up training."
      },
      {
        q: "Explain how Backpropagation and Gradient Descent work together during training.",
        a: "Backpropagation is a method for computing the gradient of the loss function with respect to each weight in the network, proceeding backwards from output to input using the chain rule. Once these gradients (slopes) are computed, Gradient Descent uses them to adjust the weights in the direction that decreases the loss. Backpropagation calculates the direction, and Gradient Descent executes the step."
      },
      {
        q: "What happens if a neural network's learning rate is set too high or too low?",
        a: "If the learning rate is too high, weight updates are too large, causing the optimization path to overshoot the minimum, bounce around, and potentially diverge completely. If the learning rate is too low, weight adjustments are minuscule, causing training to proceed extremely slowly and possibly getting trapped in local minima."
      },
      {
        q: "What is the vanishing gradient problem and why is it problematic?",
        a: "In deep networks, gradients are propagated backwards through layers via multiplication. If activation functions like Sigmoid are used, their derivatives are small (less than 0.25). Multiplying these small fractions across many layers causes the gradient to decay exponentially towards zero. As a result, early layers learn extremely slowly or stop training altogether."
      }
    ],
    flashcards: [
      {
        front: "Perceptron",
        back: "The fundamental artificial neuron model taking weighted binary inputs and producing a single binary output based on a threshold."
      },
      {
        front: "XOR (Exclusive OR)",
        back: "A logical operation representing non-linearly separable data, which single-layer perceptrons cannot compute."
      },
      {
        front: "Activation Function",
        back: "A mathematical function applied to a neuron's output to introduce non-linearity, allowing the network to learn complex patterns."
      },
      {
        front: "ReLU",
        back: "Rectified Linear Unit. A non-linear activation function defined as f(x) = max(0, x), widely used for its simplicity and speed."
      },
      {
        front: "Backpropagation",
        back: "An algorithm that calculates the derivative of the network loss with respect to each weight using the chain rule, moving backwards."
      },
      {
        front: "Gradient Descent",
        back: "An optimization algorithm used to minimize the loss function by iteratively moving weights in the direction of the steepest descent."
      },
      {
        front: "Vanishing Gradient",
        back: "The exponential decay of error gradients as they propagate backward through many layers, halting the training of early layers."
      }
    ],
    quiz: [
      {
        question: "Who invented the Perceptron in 1957?",
        options: ["Marvin Minsky", "Frank Rosenblatt", "Seymour Papert", "Geoffrey Hinton"],
        correctIndex: 1,
        explanation: "Frank Rosenblatt invented the Perceptron in 1957 at the Cornell Aeronautical Laboratory."
      },
      {
        question: "Why can't a single-layer perceptron solve the XOR logical function?",
        options: [
          "XOR requires negative weights",
          "XOR represents non-linearly separable data",
          "XOR outputs are infinite",
          "Perceptrons can only handle continuous numbers"
        ],
        correctIndex: 1,
        explanation: "Single-layer perceptrons can only draw a straight line to divide data. Since XOR inputs cannot be separated by a single straight line, it is non-linearly separable."
      },
      {
        question: "Which of the following describes the mathematical formula for the ReLU activation function?",
        options: [
          "f(x) = 1 / (1 + e^-x)",
          "f(x) = tanh(x)",
          "f(x) = max(0, x)",
          "f(x) = x^2"
        ],
        correctIndex: 2,
        explanation: "The Rectified Linear Unit (ReLU) is represented by f(x) = max(0, x), outputting 0 for negative values and the value itself for positive ones."
      },
      {
        question: "What mathematical rule from calculus forms the backbone of the backpropagation algorithm?",
        options: ["The Product Rule", "The Quotient Rule", "The Chain Rule", "L'Hôpital's Rule"],
        correctIndex: 3,
        explanation: "Backpropagation computes nested derivatives across the layers of a neural network, which relies directly on the Chain Rule of calculus."
      },
      {
        question: "What is the consequence of selecting a learning rate that is too high?",
        options: [
          "Training takes too long to reach the minimum",
          "The weights will never change",
          "The optimization may overshoot the minimum and diverge",
          "Gradients will vanish completely"
        ],
        correctIndex: 2,
        explanation: "A high learning rate forces the optimization process to take steps that are too large, causing it to overshoot the optimal loss minimum and potentially fail to converge."
      }
    ]
  },
  {
    id: "sample-2",
    fileName: "History_Of_Space_Exploration.mp4",
    fileSize: "41.2 MB",
    timestamp: Date.now() - 3600000 * 24, // 1 day ago
    transcript: `Hello and welcome to History 202. Today we'll explore the epic rivalry that defined the mid-20th century: the Space Race.

This race began in earnest on October 4, 1957, when the Soviet Union shocked the world by launching Sputnik 1, the first artificial satellite, into orbit. Sputnik was a small, polished metal sphere with four external radio antennas, broadcasting simple radio beeps. It triggered the Sputnik Crisis in Western nations, leading to the creation of NASA in 1958.

The Soviet lead continued when, on April 12, 1961, Yuri Gagarin became the first human in space, orbiting Earth in his Vostok 1 spacecraft. His flight lasted just 108 minutes, but it shook American confidence once again. In response, just weeks later, President John F. Kennedy made his bold declaration before Congress, committing the United States to landing a man on the Moon and returning him safely to Earth before the decade was out. This launched the Gemini and Apollo programs.

NASA's Apollo program was a monumental engineering effort. It culminated on July 20, 1969, with the Apollo 11 mission. Commander Neil Armstrong and Lunar Module Pilot Buzz Aldrin landed the Lunar Module, the Eagle, on the Sea of Tranquility. Armstrong famously stepped onto the lunar surface and proclaimed: 'That's one small step for man, one giant leap for mankind.'

The Apollo program successfully landed twelve astronauts on the moon across six missions, ending with Apollo 17 in 1972. The lunar science payloads set up during these missions gathered invaluable data on lunar geology, moonquakes, and solar wind.

After the Moon landings, the focus of space exploration shifted toward cooperative international efforts and orbital platforms. This transition was marked by the historic Apollo-Soyuz Test Project in 1975, where American and Soviet spacecraft docked in orbit, signaling a symbolic end to the Space Race. This cooperation eventually paved the way for the International Space Station, or ISS, which has been continuously occupied since November 2000.

In the next class, we'll examine the robotic pioneers of our outer solar system—Voyager 1 and 2. See you then!`,
    summary: "This history lecture examines the geopolitical and technological rivalry of the Space Race between the US and USSR during the Cold War. It traces key historical milestones, beginning with the Soviet launches of Sputnik 1 in 1957 and Yuri Gagarin in Vostok 1 in 1961, which galvanized American political commitment. The lecture highlights the Apollo 11 lunar landing in 1969 and details the subsequent transition from competitive space exploration to international scientific collaboration, exemplified by the Apollo-Soyuz Test Project and the International Space Station.",
    keyTakeaways: [
      "The Space Race was a direct product of Cold War geopolitical tension between the US and the Soviet Union.",
      "Sputnik 1 (1957) was the first artificial satellite, initiating the Space Race and motivating the creation of NASA in 1958.",
      "Yuri Gagarin became the first human in space in Vostok 1 (1961), provoking JFK's pledge to land an American on the moon before 1970.",
      "Apollo 11 successfully achieved the first lunar landing on July 20, 1969, with Neil Armstrong and Buzz Aldrin.",
      "The Apollo-Soyuz Test Project in 1975 marked the shift from competitive rivalry to international space cooperation, leading to the ISS."
    ],
    topics: [
      "The Space Race",
      "Sputnik 1",
      "Yuri Gagarin",
      "Vostok 1",
      "NASA Foundation",
      "Apollo 11 Landing",
      "Apollo-Soyuz Test Project",
      "International Space Station (ISS)"
    ],
    qa: [
      {
        q: "What was Sputnik 1 and why was its launch historically significant?",
        a: "Sputnik 1 was the first artificial satellite, launched into low Earth orbit by the Soviet Union on October 4, 1957. Historically, it was significant because it demonstrated advanced Soviet missile technology, creating fear in the West (the Sputnik Crisis) that the Soviets could launch nuclear warheads. It immediately accelerated US space investments and prompted the founding of NASA."
      },
      {
        q: "What motivated President John F. Kennedy's declaration to land a man on the Moon?",
        a: "Kennedy was motivated by political urgency. After the Soviets successfully sent Yuri Gagarin into orbit in April 1961, the United States was perceived as lagging in technology and education. JFK sought a highly visible, ambitious goal that the US could win, choosing the lunar landing as the ultimate display of American technological and economic capability."
      },
      {
        q: "Who were the astronauts involved in the Apollo 11 landing, and what were their roles?",
        a: "The Apollo 11 mission featured three astronauts: Neil Armstrong (Mission Commander, who was the first person to walk on the moon), Buzz Aldrin (Lunar Module Pilot, who joined Armstrong on the lunar surface), and Michael Collins (Command Module Pilot, who remained in lunar orbit to ensure a safe return flight)."
      },
      {
        q: "How did space exploration transition from competition to collaboration?",
        a: "As the Apollo program concluded and Cold War tensions thawed slightly, both nations recognized the massive financial and material costs of solo space operations. In 1975, the Apollo-Soyuz Test Project featured the docking of US and Soviet vessels in space. The symbolic handshake in orbit began an era of cooperation that led to joint Space Shuttle-Mir missions and, ultimately, the construction of the International Space Station (ISS)."
      },
      {
        q: "What scientific discoveries resulted from the Apollo Moon landings?",
        a: "Apollo astronauts collected over 800 pounds of lunar rocks and soil, which revealed that the Moon is extremely dry, contains no water or life, and shared a common early history with Earth, supporting the Giant Impact Hypothesis of the Moon's origin. Seismometers placed on the Moon also detected moonquakes, revealing its interior structure."
      }
    ],
    flashcards: [
      {
        front: "Sputnik 1",
        back: "The first artificial satellite, launched by the USSR in 1957, igniting the Space Race."
      },
      {
        front: "Yuri Gagarin",
        back: "Soviet cosmonaut who became the first human in space, orbiting Earth in Vostok 1 on April 12, 1961."
      },
      {
        front: "NASA",
        back: "National Aeronautics and Space Administration, founded in 1958 in response to Soviet space achievements."
      },
      {
        front: "Apollo 11",
        back: "The historic NASA spaceflight that landed Neil Armstrong and Buzz Aldrin on the Moon on July 20, 1969."
      },
      {
        front: "Apollo-Soyuz",
        back: "The 1975 joint US-Soviet mission that marked the symbolic transition from race to cooperative spaceflight."
      },
      {
        front: "ISS",
        back: "International Space Station. A collaborative orbital research facility inhabited continuously since November 2000."
      }
    ],
    quiz: [
      {
        question: "When did the Soviet Union launch Sputnik 1 into orbit?",
        options: ["October 4, 1955", "October 4, 1957", "July 20, 1961", "November 12, 1958"],
        correctIndex: 1,
        explanation: "Sputnik 1 was launched on October 4, 1957, triggering the Space Race."
      },
      {
        question: "Who was the first human to orbit Earth?",
        options: ["Alan Shepard", "Neil Armstrong", "Yuri Gagarin", "John Glenn"],
        correctIndex: 2,
        explanation: "Yuri Gagarin became the first human in space on April 12, 1961, orbiting Earth in Vostok 1."
      },
      {
        question: "What was the name of the Apollo 11 Lunar Module that landed on the Moon's surface?",
        options: ["The Eagle", "Vostok", "Sputnik", "Apollo-Soyuz"],
        correctIndex: 0,
        explanation: "The Lunar Module that Neil Armstrong and Buzz Aldrin steered to the surface was named 'the Eagle'."
      },
      {
        question: "Which mission in 1975 symbolized the end of the competitive Space Race?",
        options: ["Apollo 17", "Gemini 4", "Apollo-Soyuz Test Project", "Skylab 1"],
        correctIndex: 2,
        explanation: "The Apollo-Soyuz Test Project in 1975, where American and Soviet spacecraft docked, represents the end of the Space Race."
      },
      {
        question: "How many humans have walked on the Moon's surface?",
        options: ["2", "6", "12", "24"],
        correctIndex: 2,
        explanation: "Across six successful landing missions (Apollo 11, 12, 14, 15, 16, 17), exactly 12 astronauts walked on the Moon."
      }
    ]
  }
];
