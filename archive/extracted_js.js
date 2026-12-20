
        // 页面元素
        const pages = {
            page1: document.getElementById('page1'),
            page2: document.getElementById('page2'),
            page3: document.getElementById('page3'),
            page4: document.getElementById('page4'),
            aiMode: document.getElementById('ai-mode-page'),
            score: document.getElementById('score-page'),
            analysis: document.getElementById('analysis-page')
        };
        const btn = {
            choiceMode: document.getElementById('btn-choice-mode'),
            aiMode: document.getElementById('btn-ai-mode'),
            grade5: document.getElementById('btn-grade5'),
            backToPage1: document.getElementById('btn-back-to-page1'),
            backToPage2: document.getElementById('btn-back-to-page2'),
            backToPage3: document.getElementById('btn-back-to-page3'),
            backAi: document.getElementById('btn-back-ai'),
            endExercise: document.getElementById('btn-end-exercise'),
            next: document.getElementById('btn-next'),
            unit1: document.getElementById('btn-unit1'),
            unit2: document.getElementById('btn-unit2'),
            unit3: document.getElementById('btn-unit3'),
            unit4: document.getElementById('btn-unit4'),
            unit5: document.getElementById('btn-unit5'),
            unit6: document.getElementById('btn-unit6'),
            unit7: document.getElementById('btn-unit7'),
            unit8: document.getElementById('btn-unit8'),
            // AI模式按钮
            submitAnswer: document.getElementById('btn-submit-answer'),
            prevQuestion: document.getElementById('btn-prev-question'),
            nextQuestion: document.getElementById('btn-next-question'),
            // 成绩页面按钮
            tryAgain: document.getElementById('btn-try-again'),
            chooseUnit: document.getElementById('btn-choose-unit'),
            backToUnit: document.getElementById('btn-back-to-unit')
        };
        const qElements = {
            text: document.getElementById('question-text'),
            number: document.getElementById('current-q'),
            total: document.getElementById('total-q'),
            options: {
                a: document.getElementById('option-a'),
                b: document.getElementById('option-b'),
                c: document.getElementById('option-c'),
                d: document.getElementById('option-d')
            },
            feedback: {
                container: document.getElementById('feedback'),
                text: document.getElementById('feedback-text'),
                correctAns: document.getElementById('correct-ans')
            }
        };
        const scoreElements = {
            score: document.getElementById('final-score'),
            correct: document.getElementById('correct-count'),
            wrong: document.getElementById('wrong-count')
        };
        const aiElements = {
            questionText: document.getElementById('question-text-ai'),
            answerTextarea: document.getElementById('answer-textarea'),
            result: document.getElementById('ai-result'),
            explanation: document.getElementById('ai-explanation')
        };
        const analysisElements = {
            totalStats: document.getElementById('total-stats'),
            categoryStats: document.getElementById('category-stats'),
            weaknessesStrengths: document.getElementById('weaknesses-strengths'),
            learningSuggestions: document.getElementById('learning-suggestions'),
            loadingSuggestions: document.getElementById('loading-suggestions')
        };

        // 全局变量
        let currentUnit = null;
        let currentQuestionIndex = 0;
        let correctAnswers = 0;
        let questions = [];
        let aiQuestions = [];
        let currentAiQuestionIndex = 0;
        let isComprehensiveTraining = false;
        let categoryResults = {};

        // Questions are now loaded from the backend API via fetch

        // 页面切换函数
        function showPage(pageId) {
            // 隐藏所有页面
            Object.values(pages).forEach(page => {
                if (page) {
                    page.classList.add('hidden');
                    page.classList.remove('fade-in');
                }
            });

            // 显示指定页面
            const pageToShow = pages[pageId];
            if (pageToShow) {
                pageToShow.classList.remove('hidden');
                // 添加淡入动画
                setTimeout(() => {
                    pageToShow.classList.add('fade-in');
                }, 5);
            }
        }

        const UNIT_NAMES = {
            'unit1': '1. 整數四則運算',
            'unit2': '2. 因數與倍數',
            'unit3': '3. 分數與小數',
            'unit4': '4. 幾何圖形與面積',
            'unit5': '5. 時間與重量計算',
            'unit6': '6. 生活中的數學',
            'unit7': '7. 統計圖表',
            'unit8': '綜合能力訓練'
        };

        // 初始化选择题模式
        async function initChoiceMode(unit) {
            currentUnit = unit;
            currentQuestionIndex = 0;
            correctAnswers = 0;
            categoryResults = {};

            // 更新標題
            const unitTitle = document.getElementById('current-unit-title');
            if (unitTitle) unitTitle.textContent = UNIT_NAMES[unit] || '單元練習';

            try {
                if (unit === 'unit8') {
                    isComprehensiveTraining = true;
                    // 从服务器获取综合训练题目集 (后端已控制数量)
                    const response = await fetch('/api/questions');
                    const allData = await response.json();

                    questions = [];
                    Object.values(allData.units).forEach(unitQs => {
                        questions = questions.concat(unitQs);
                    });
                } else {
                    isComprehensiveTraining = false;
                    // 从服务器获取指定单元的题目集 (后端已控制数量)
                    const response = await fetch(`/api/questions/units/${unit}`);
                    if (!response.ok) throw new Error('Unit fetch failed');
                    questions = await response.json();
                }

                // 进行洗牌增加随机性
                questions = shuffleArray(questions);

                // 更新总题数显示
                qElements.total.textContent = questions.length;

                // 显示第一题
                showQuestion(currentQuestionIndex);

                // 显示题目页
                showPage('page4');
            } catch (error) {
                console.error('Error loading questions:', error);
                alert('加载题目失败，请确保服务器已启动并正确配置 AI 接口。');
            }
        }

        // 显示选择题
        function showQuestion(index) {
            if (index < questions.length) {
                const question = questions[index];

                // 更新題目文本
                qElements.text.textContent = question.question;

                // 更新選項
                qElements.options.a.textContent = question.options[0];
                qElements.options.b.textContent = question.options[1];
                qElements.options.c.textContent = question.options[2];
                qElements.options.d.textContent = question.options[3];

                // 更新当前题号
                qElements.number.textContent = index + 1;

                // 更新進度條
                const progressBar = document.getElementById('progress-bar');
                if (progressBar) {
                    const percent = ((index + 1) / questions.length) * 100;
                    progressBar.style.width = `${percent}%`;
                }

                // 重置选项样式
                Object.values(qElements.options).forEach(option => {
                    option.classList.remove('option-correct', 'option-incorrect');
                    option.classList.add('cursor-pointer');
                });

                // 隐藏反馈和下一题按钮
                qElements.feedback.container.classList.add('hidden');
                btn.next.classList.add('hidden');

                // 添加选项点击事件
                Object.values(qElements.options).forEach(option => {
                    option.onclick = function () {
                        checkAnswer(option, question.correct, question.category);
                    };
                });
            } else {
                if (isComprehensiveTraining) {
                    showAnalysisPage();
                } else {
                    // 题目做完了，显示成绩
                    showScorePage();
                }
            }
        }

        // 检查选择题答案
        function checkAnswer(selectedOption, correctAnswer, category) {
            // 禁用所有选项点击
            Object.values(qElements.options).forEach(option => {
                option.onclick = null;
                option.classList.remove('cursor-pointer');
            });

            const selectedAnswer = selectedOption.getAttribute('data-answer');

            // 显示正确和错误的选项
            Object.values(qElements.options).forEach(option => {
                if (option.getAttribute('data-answer') === correctAnswer) {
                    option.classList.add('option-correct');
                } else if (option === selectedOption && selectedAnswer !== correctAnswer) {
                    option.classList.add('option-incorrect');
                }
            });

            // 显示反馈
            qElements.feedback.container.classList.remove('hidden');

            if (selectedAnswer === correctAnswer) {
                qElements.feedback.text.textContent = '回答正确！';
                qElements.feedback.text.classList.add('text-secondary');
                qElements.feedback.text.classList.remove('text-danger');
                qElements.feedback.correctAns.textContent = '';
                correctAnswers++;
                if (!categoryResults[category]) {
                    categoryResults[category] = { total: 0, correct: 0 };
                }
                categoryResults[category].total++;
                categoryResults[category].correct++;
            } else {
                qElements.feedback.text.textContent = '回答错误！';
                qElements.feedback.text.classList.add('text-danger');
                qElements.feedback.text.classList.remove('text-secondary');
                qElements.feedback.correctAns.textContent = `正确答案是：${correctAnswer}`;
                if (!categoryResults[category]) {
                    categoryResults[category] = { total: 0, correct: 0 };
                }
                categoryResults[category].total++;
            }

            // 显示下一题按钮
            btn.next.classList.remove('hidden');
        }

        // 显示成绩页
        function showScorePage() {
            const score = Math.round((correctAnswers / questions.length) * 100);

            scoreElements.score.textContent = score;
            scoreElements.correct.textContent = correctAnswers;
            scoreElements.wrong.textContent = questions.length - correctAnswers;

            showPage('score');
        }

        // 初始化AI模式
        async function initAiMode() {
            try {
                const response = await fetch('/api/questions/ai');
                if (!response.ok) throw new Error('AI questions fetch failed');
                aiQuestions = await response.json();
                currentAiQuestionIndex = 0;

                // 显示第一题
                showAiQuestion(currentAiQuestionIndex);

                // 显示AI模式页
                showPage('aiMode');
            } catch (error) {
                console.error('Error loading AI questions:', error);
                alert('加载解答题失败，请检查服务器连接。');
            }
        }

        // 显示AI模式题目
        function showAiQuestion(index) {
            if (index < aiQuestions.length) {
                const question = aiQuestions[index];
                aiElements.questionText.textContent = question.question;
                aiElements.answerTextarea.value = '';
                aiElements.result.classList.add('hidden');
            }
        }

        // 提交AI模式答案
        async function submitAiAnswer() {
            // 显示加载状态
            btn.submitAnswer.innerHTML = '<div class="loader"></div> 正在生成解析...';
            btn.submitAnswer.disabled = true;

            try {
                const question = aiQuestions[currentAiQuestionIndex];
                const response = await fetch('/api/ai/solve-question', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ question: question.question })
                });

                if (!response.ok) throw new Error('AI solve failed');
                const data = await response.json();

                aiElements.explanation.textContent = data.explanation;
                aiElements.result.classList.remove('hidden');
            } catch (error) {
                console.error('AI Solver Error:', error);
                aiElements.explanation.textContent = '解析生成失败，请检查 AI API 配置。';
                aiElements.result.classList.remove('hidden');
            } finally {
                // 恢复按钮状态
                btn.submitAnswer.innerHTML = '<i class="fa fa-paper-plane mr-2"></i> 提交答案';
                btn.submitAnswer.disabled = false;
            }
        }

        // 数组随机打乱函数
        function shuffleArray(array) {
            const newArray = [...array];
            for (let i = newArray.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
            }
            return newArray;
        }

        // 显示综合训练分析页
        function showAnalysisPage() {
            // 清空之前的内容
            analysisElements.totalStats.innerHTML = '';
            analysisElements.categoryStats.innerHTML = '';
            analysisElements.weaknessesStrengths.innerHTML = '';
            analysisElements.learningSuggestions.innerHTML = '';

            // 总答题统计
            const totalQuestions = questions.length;
            const totalCorrect = correctAnswers;
            const totalWrong = totalQuestions - totalCorrect;
            const totalAccuracy = ((totalCorrect / totalQuestions) * 100).toFixed(2) + '%';

            const totalStatsRow = document.createElement('tr');
            totalStatsRow.innerHTML = `
                <td class="px-4 py-2">${totalQuestions}</td>
                <td class="px-4 py-2">${totalCorrect}</td>
                <td class="px-4 py-2">${totalWrong}</td>
                <td class="px-4 py-2">${totalAccuracy}</td>
            `;
            analysisElements.totalStats.appendChild(totalStatsRow);

            // 分类统计
            let weaknesses = [];
            let strengths = [];
            for (const category in categoryResults) {
                const { total, correct } = categoryResults[category];
                const accuracy = ((correct / total) * 100).toFixed(2) + '%';

                const categoryStatsRow = document.createElement('tr');
                categoryStatsRow.innerHTML = `
                    <td class="px-4 py-2">${category}</td>
                    <td class="px-4 py-2">${total}</td>
                    <td class="px-4 py-2">${correct}</td>
                    <td class="px-4 py-2">${accuracy}</td>
                `;
                analysisElements.categoryStats.appendChild(categoryStatsRow);

                if (parseFloat(accuracy) < 60) {
                    weaknesses.push({ category, accuracy });
                } else if (parseFloat(accuracy) > 80) {
                    strengths.push({ category, accuracy });
                }
            }

            // 排序薄弱点和强点
            weaknesses.sort((a, b) => parseFloat(a.accuracy) - parseFloat(b.accuracy));
            strengths.sort((a, b) => parseFloat(b.accuracy) - parseFloat(a.accuracy));

            // 薄弱点和强点
            const weaknessesText = weaknesses.length > 0
                ? weaknesses.map(w => `${w.category} (正确率: ${w.accuracy})`).join(', ')
                : '无';
            const strengthsText = strengths.length > 0
                ? strengths.map(s => `${s.category} (正确率: ${s.accuracy})`).join(', ')
                : '无';

            const weaknessesStrengthsHtml = `
                <p class="mb-2">薄弱点：${weaknessesText}</p>
                <p>强点：${strengthsText}</p>
            `;
            analysisElements.weaknessesStrengths.innerHTML = weaknessesStrengthsHtml;

            // 学习建议 - 通过API生成
            generateLearningSuggestions(weaknesses, strengths);

            showPage('analysis');
        }

        // 通过API生成学习建议
        async function generateLearningSuggestions(weaknesses, strengths) {
            // 显示加载状态
            analysisElements.loadingSuggestions.classList.remove('hidden');
            analysisElements.learningSuggestions.innerHTML = '';

            try {
                // 准备发送到API的数据
                const apiData = {
                    weaknesses: weaknesses.map(w => w.category),
                    strengths: strengths.map(s => s.category),
                    totalAccuracy: ((correctAnswers / questions.length) * 100).toFixed(2)
                };

                const response = await fetch('/api/ai/analyze-performance', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(apiData)
                });

                if (!response.ok) throw new Error('AI analysis failed');
                const data = await response.json();

                // 创建一个pre元素来保持格式
                const preElement = document.createElement('pre');
                preElement.style.fontFamily = 'Inter, system-ui, sans-serif';
                preElement.style.whiteSpace = 'pre-wrap';
                preElement.style.wordBreak = 'break-word';
                preElement.textContent = data.suggestions;

                analysisElements.learningSuggestions.appendChild(preElement);
            } catch (error) {
                console.error('AI Analysis Error:', error);
                analysisElements.learningSuggestions.innerHTML = '<p class="text-danger">建议生成失败，请检查 AI API 配置。</p>';
            } finally {
                // 隐藏加载状态
                analysisElements.loadingSuggestions.classList.add('hidden');
            }
        }

        // 事件监听
        document.addEventListener('DOMContentLoaded', function () {
            // 选择题模式按钮
            btn.choiceMode.addEventListener('click', function () {
                showPage('page2');
            });

            // 大题模式按钮
            btn.aiMode.addEventListener('click', function () {
                initAiMode();
            });

            // 年级选择按钮
            btn.grade5.addEventListener('click', function () {
                showPage('page3');
            });

            // 返回按钮
            btn.backToPage1.addEventListener('click', function () {
                showPage('page1');
            });

            btn.backToPage2.addEventListener('click', function () {
                showPage('page2');
            });

            btn.backToPage3.addEventListener('click', function () {
                showPage('page3');
            });

            btn.backAi.addEventListener('click', function () {
                showPage('page1');
            });

            btn.endExercise.addEventListener('click', function () {
                if (isComprehensiveTraining) {
                    showPage('page3');
                } else {
                    showPage('page3');
                }
            });

            // 单元选择按钮
            btn.unit1.addEventListener('click', function () {
                initChoiceMode('unit1');
            });

            btn.unit2.addEventListener('click', function () {
                initChoiceMode('unit2');
            });

            btn.unit3.addEventListener('click', function () {
                initChoiceMode('unit3');
            });

            btn.unit4.addEventListener('click', function () {
                initChoiceMode('unit4');
            });

            btn.unit5.addEventListener('click', function () {
                initChoiceMode('unit5');
            });

            btn.unit6.addEventListener('click', function () {
                initChoiceMode('unit6');
            });

            btn.unit7.addEventListener('click', function () {
                initChoiceMode('unit7');
            });

            btn.unit8.addEventListener('click', function () {
                initChoiceMode('unit8');
            });

            // 下一题按钮
            btn.next.addEventListener('click', function () {
                currentQuestionIndex++;
                showQuestion(currentQuestionIndex);
            });

            // AI模式按钮
            btn.submitAnswer.addEventListener('click', function () {
                submitAiAnswer();
            });

            btn.prevQuestion.addEventListener('click', function () {
                if (currentAiQuestionIndex > 0) {
                    currentAiQuestionIndex--;
                    showAiQuestion(currentAiQuestionIndex);
                }
            });

            btn.nextQuestion.addEventListener('click', function () {
                if (currentAiQuestionIndex < aiQuestions.length - 1) {
                    currentAiQuestionIndex++;
                    showAiQuestion(currentAiQuestionIndex);
                }
            });

            // 成绩页面按钮
            btn.tryAgain.addEventListener('click', function () {
                initChoiceMode(currentUnit);
            });

            btn.chooseUnit.addEventListener('click', function () {
                showPage('page3');
            });

            // 综合训练分析页返回按钮
            btn.backToUnit.addEventListener('click', function () {
                showPage('page3');
            });
        });
    