  /* ==================== COMPLEX CALCULATOR JAVASCRIPT LOGIC ==================== */

        // Enhanced state management for complex calculator
        let currentInput = '0';           // Current display value
        let calculationHistory = '';      // History of calculations
        let shouldResetDisplay = false;   // Flag to reset display
        let angleMode = 'deg';           // Angle mode: 'deg' or 'rad'
        let memoryValue = 0;             // Memory storage value
        let parenthesesCount = 0;        // Track open parentheses
        let lastResult = 0;              // Store last calculation result
        
        // DOM element references
        const mainDisplay = document.getElementById('mainDisplay');
        const historyDisplay = document.getElementById('historyDisplay');
        const memoryIndicator = document.getElementById('memoryIndicator');

        /**
         * DISPLAY MANAGEMENT FUNCTIONS
         * Handle all display updates and formatting
         */

        function updateDisplay() {
            // Format large numbers with scientific notation
            let displayValue = currentInput;
            
            if (displayValue.length > 15 && !isNaN(displayValue)) {
                const num = parseFloat(displayValue);
                displayValue = num.toExponential(6);
            }
            
            mainDisplay.textContent = displayValue || '0';
            updateMemoryIndicator();
        }

        function updateHistoryDisplay(expression = '') {
            historyDisplay.textContent = expression;
        }

        function updateMemoryIndicator() {
            memoryIndicator.textContent = memoryValue !== 0 ? 'M' : '';
        }

        /**
         * INPUT HANDLING FUNCTIONS
         * Process different types of user input
         */

        function appendToDisplay(value) {
            if (shouldResetDisplay) {
                currentInput = '';
                shouldResetDisplay = false;
            }

            // Handle different input types
            if (value === '.') {
                handleDecimalInput();
            } else if (['+', '-', '*', '/'].includes(value)) {
                handleOperatorInput(value);
            } else {
                handleNumberInput(value);
            }

            updateDisplay();
        }

        function handleDecimalInput() {
            // More sophisticated decimal handling for complex expressions
            const segments = currentInput.split(/[+\-*/()]/);
            const lastSegment = segments[segments.length - 1];
            
            if (!lastSegment.includes('.') && lastSegment !== '') {
                currentInput += '.';
            } else if (lastSegment === '') {
                currentInput += '0.';
            }
        }

        function handleOperatorInput(operator) {
            if (currentInput === '') {
                if (operator === '-') {
                    currentInput = '-';
                }
                return;
            }

            const lastChar = currentInput.slice(-1);
            const operators = ['+', '-', '*', '/'];

            if (operators.includes(lastChar)) {
                currentInput = currentInput.slice(0, -1) + operator;
            } else {
                currentInput += operator;
            }
        }

        function handleNumberInput(number) {
            if (currentInput === '0' && number !== '0') {
                currentInput = number;
            } else if (!(currentInput === '0' && number === '0')) {
                currentInput += number;
            }
        }

        /**
         * ADVANCED MATHEMATICAL FUNCTIONS
         * Handle complex mathematical operations
         */

        function insertFunction(funcStart, funcEnd) {
            if (shouldResetDisplay) {
                currentInput = '';
                shouldResetDisplay = false;
            }

            // Smart insertion based on current context
            if (currentInput === '0' || currentInput === '') {
                currentInput = funcStart;
            } else {
                // Check if we need to add multiplication
                const lastChar = currentInput.slice(-1);
                if (!isNaN(lastChar) || lastChar === ')') {
                    currentInput += '*' + funcStart;
                } else {
                    currentInput += funcStart;
                }
            }

            if (funcEnd) {
                // Position cursor logically (simulate with parentheses counting)
                parenthesesCount++;
            }

            updateDisplay();
        }

        function insertConstant(constant) {
            if (shouldResetDisplay) {
                currentInput = '';
                shouldResetDisplay = false;
            }

            const constantValue = constant === 'Math.PI' ? 'π' : 'e';
            
            if (currentInput === '0' || currentInput === '') {
                currentInput = constantValue;
            } else {
                const lastChar = currentInput.slice(-1);
                if (!isNaN(lastChar) || lastChar === ')' || lastChar === 'π' || lastChar === 'e') {
                    currentInput += '*' + constantValue;
                } else {
                    currentInput += constantValue;
                }
            }

            updateDisplay();
        }

        /**
         * TRIGONOMETRIC FUNCTIONS
         * Handle angle-dependent calculations
         */

        function insertTrigFunction(trigFunc) {
            const funcMap = {
                'sin': 'sin(',
                'cos': 'cos(',
                'tan': 'tan('
            };

            insertFunction(funcMap[trigFunc], ')');
        }

        function insertInverseTrigFunction(invTrigFunc) {
            const funcMap = {
                'asin': 'asin(',
                'acos': 'acos(',
                'atan': 'atan('
            };

            insertFunction(funcMap[invTrigFunc], ')');
        }

        function setAngleMode(mode) {
            angleMode = mode;
            
            // Update UI
            document.getElementById('degBtn').classList.toggle('active', mode === 'deg');
            document.getElementById('radBtn').classList.toggle('active', mode === 'rad');
        }

        /**
         * MEMORY FUNCTIONS
         * Handle calculator memory operations
         */

        function memoryRecall() {
            if (shouldResetDisplay) {
                currentInput = '';
                shouldResetDisplay = false;
            }

            if (currentInput === '0' || currentInput === '') {
                currentInput = memoryValue.toString();
            } else {
                currentInput += memoryValue.toString();
            }
            
            updateDisplay();
        }

        function memoryAdd() {
            try {
                const value = evaluateExpression(currentInput);
                memoryValue += value;
                updateMemoryIndicator();
            } catch (error) {
                showError('Memory Error');
            }
        }

        function memorySubtract() {
            try {
                const value = evaluateExpression(currentInput);
                memoryValue -= value;
                updateMemoryIndicator();
            } catch (error) {
                showError('Memory Error');
            }
        }

        function memoryClear() {
            memoryValue = 0;
            updateMemoryIndicator();
        }

        /**
         * UTILITY FUNCTIONS
         * Helper functions for various operations
         */

        function toggleSign() {
            if (currentInput === '0' || currentInput === '') return;

            if (currentInput.startsWith('-')) {
                currentInput = currentInput.substring(1);
            } else {
                currentInput = '-' + currentInput;
            }

            updateDisplay();
        }

        function factorial(n) {
            if (n < 0) throw new Error('Factorial of negative number');
            if (n === 0 || n === 1) return 1;
            if (n > 170) throw new Error('Factorial too large');
            
            let result = 1;
            for (let i = 2; i <= n; i++) {
                result *= i;
            }
            return result;
        }

        function degToRad(degrees) {
            return degrees * (Math.PI / 180);
        }

        function radToDeg(radians) {
            return radians * (180 / Math.PI);
        }

        /**
         * CALCULATION ENGINE
         * Advanced expression evaluation with error handling
         */

        function evaluateExpression(expression) {
            // Replace display symbols with JavaScript equivalents
            let processedExpression = expression
                .replace(/×/g, '*')
                .replace(/π/g, Math.PI)
                .replace(/e(?![0-9])/g, Math.E)
                .replace(/sin\(/g, angleMode === 'deg' ? 'Math.sin(degToRad(' : 'Math.sin(')
                .replace(/cos\(/g, angleMode === 'deg' ? 'Math.cos(degToRad(' : 'Math.cos(')
                .replace(/tan\(/g, angleMode === 'deg' ? 'Math.tan(degToRad(' : 'Math.tan(')
                .replace(/asin\(/g, angleMode === 'deg' ? 'radToDeg(Math.asin(' : 'Math.asin(')
                .replace(/acos\(/g, angleMode === 'deg' ? 'radToDeg(Math.acos(' : 'Math.acos(')
                .replace(/atan\(/g, angleMode === 'deg' ? 'radToDeg(Math.atan(' : 'Math.atan(');

            // Handle angle mode conversions for inverse trig functions
            if (angleMode === 'deg') {
                processedExpression = processedExpression.replace(/Math\.sin\(degToRad\(/g, 'Math.sin(degToRad(');
                // Add closing parentheses for degree conversions
                let openCount = (processedExpression.match(/degToRad\(/g) || []).length;
                let closeCount = (processedExpression.match(/\)\)/g) || []).length;
                for (let i = 0; i < openCount - closeCount; i++) {
                    processedExpression += ')';
                }
            }

            // Create safe evaluation context
            const safeEval = new Function(
                'Math', 'degToRad', 'radToDeg', 'factorial',
                `"use strict"; return (${processedExpression});`
            );

            return safeEval(Math, degToRad, radToDeg, factorial);
        }

        function calculate() {
            try {
                if (!currentInput || currentInput === '') {
                    return;
                }

                // Store the expression for history
                const originalExpression = currentInput;
                
                // Remove trailing operators
                let expression = currentInput.replace(/[+\-*/]+$/, '');
                
                if (!expression) {
                    return;
                }

                // Evaluate the expression
                let result = evaluateExpression(expression);

                // Handle special cases
                if (!isFinite(result)) {
                    throw new Error('Invalid result');
                }

                // Format result
                result = Math.round(result * 1e12) / 1e12; // Handle floating point precision
                
                // Update displays
                updateHistoryDisplay(originalExpression + ' =');
                currentInput = result.toString();
                lastResult = result;
                shouldResetDisplay = true;

            } catch (error) {
                showError('Error');
                console.error('Calculation error:', error);
            }

            updateDisplay();
        }

        /**
         * CLEAR AND DELETE FUNCTIONS
         * Handle various clear operations
         */

        function clearAll() {
            currentInput = '0';
            calculationHistory = '';
            shouldResetDisplay = false;
            parenthesesCount = 0;
            updateDisplay();
            updateHistoryDisplay();
        }

        function deleteLast() {
            if (shouldResetDisplay || currentInput === 'Error') {
                clearAll();
                return;
            }

            currentInput = currentInput.slice(0, -1);
            
            if (currentInput === '' || currentInput === '-') {
                currentInput = '0';
            }

            updateDisplay();
        }

        /**
         * ERROR HANDLING
         * Manage error states and recovery
         */

        function showError(message) {
            currentInput = message;
            shouldResetDisplay = true;
            mainDisplay.classList.add('error');
            
            setTimeout(() => {
                mainDisplay.classList.remove('error');
            }, 2000);
        }

        /**
         * KEYBOARD SUPPORT
         * Enhanced keyboard functionality for scientific calculator
         */

        document.addEventListener('keydown', function(event) {
            const key = event.key;
            
            // Prevent default for calculator keys
            if ('0123456789+-*/.=()'.includes(key) || 
                ['Enter', 'Escape', 'Backspace', 'Delete'].includes(key)) {
                event.preventDefault();
            }

            // Handle key mappings
            if ('0123456789'.includes(key)) {
                appendToDisplay(key);
            } else if (key === '+') {
                appendToDisplay('+');
            } else if (key === '-') {
                appendToDisplay('-');
            } else if (key === '*') {
                appendToDisplay('*');
            } else if (key === '/') {
                appendToDisplay('/');
            } else if (key === '.') {
                appendToDisplay('.');
            } else if (key === '(') {
                appendToDisplay('(');
            } else if (key === ')') {
                appendToDisplay(')');
            } else if (key === 'Enter' || key === '=') {
                calculate();
            } else if (key === 'Escape') {
                clearAll();
            } else if (key === 'Backspace' || key === 'Delete') {
                deleteLast();
            }
        });

        /**
         * BUTTON RIPPLE EFFECT
         * Add visual feedback for button presses
         */

        document.querySelectorAll('button').forEach(button => {
            button.addEventListener('click', function(e) {
                const ripple = document.createElement('span');
                const rect = this.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.width = ripple.style.height = size + 'px';
                ripple.style.left = x + 'px';
                ripple.style.top = y + 'px';
                ripple.classList.add('ripple');
                
                this.appendChild(ripple);
                
                setTimeout(() => {
                    ripple.remove();
                }, 600);
            });
        });

        // Initialize calculator
        updateDisplay();
        updateMemoryIndicator();