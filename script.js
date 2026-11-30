const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const keypadEl = document.querySelector(".keypad");
const operatorButtons = document.querySelectorAll("[data-operator]");

const OPERATOR_SYMBOLS = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷",
};

const state = {
    current: "0",
    previous: null,
    operator: null,
    overwrite: false,
    error: false,
};

function formatNumber(value) {
    if (value === "Error") return "Error";
    const num = Number(value);
    if (!Number.isFinite(num)) return "Error";

    // Avoid floating-point artifacts such as 0.1 + 0.2 = 0.30000000000000004
    const rounded = Number(num.toPrecision(12));
    return String(rounded);
}

function compute(leftStr, operator, rightStr) {
    const left = Number(leftStr);
    const right = Number(rightStr);

    switch (operator) {
        case "+":
            return formatNumber(left + right);
        case "-":
            return formatNumber(left - right);
        case "*":
            return formatNumber(left * right);
        case "/":
            if (right === 0) return "Error";
            return formatNumber(left / right);
        default:
            return rightStr;
    }
}

function render() {
    resultEl.textContent = state.current;

    if (state.previous !== null && state.operator !== null) {
        expressionEl.textContent = `${state.previous} ${OPERATOR_SYMBOLS[state.operator]}`;
    } else {
        expressionEl.textContent = "";
    }

    operatorButtons.forEach((btn) => {
        const isActive =
            state.operator === btn.dataset.operator && state.overwrite && !state.error;
        btn.classList.toggle("active", isActive);
    });
}

function resetAll() {
    state.current = "0";
    state.previous = null;
    state.operator = null;
    state.overwrite = false;
    state.error = false;
}

function inputDigit(digit) {
    if (state.error) resetAll();

    if (state.overwrite) {
        state.current = digit;
        state.overwrite = false;
        return;
    }

    if (state.current === "0") {
        state.current = digit;
    } else if (state.current.replace("-", "").replace(".", "").length < 15) {
        state.current += digit;
    }
}

function inputDecimal() {
    if (state.error) resetAll();

    if (state.overwrite) {
        state.current = "0.";
        state.overwrite = false;
        return;
    }

    if (!state.current.includes(".")) {
        state.current += ".";
    }
}

function toggleSign() {
    if (state.error || state.current === "0") return;
    state.current = state.current.startsWith("-")
        ? state.current.slice(1)
        : `-${state.current}`;
}

function applyPercent() {
    if (state.error) return;
    state.current = formatNumber(Number(state.current) / 100);
    state.overwrite = true;
}

function backspace() {
    if (state.error) {
        resetAll();
        return;
    }

    if (state.overwrite) {
        if (state.operator === null) {
            resetAll();
        }
        return;
    }

    if (state.current.length <= 1 || (state.current.length === 2 && state.current.startsWith("-"))) {
        state.current = "0";
    } else {
        state.current = state.current.slice(0, -1);
    }
}

function chooseOperator(nextOperator) {
    if (state.error) return;

    if (state.operator !== null && !state.overwrite) {
        const outcome = compute(state.previous, state.operator, state.current);
        if (outcome === "Error") {
            state.current = "Error";
            state.previous = null;
            state.operator = null;
            state.error = true;
            return;
        }
        state.current = outcome;
    }

    state.previous = state.current;
    state.operator = nextOperator;
    state.overwrite = true;
}

function evaluate() {
    if (state.error || state.operator === null || state.previous === null) return;

    const left = state.previous;
    const op = state.operator;
    const right = state.current;
    const outcome = compute(left, op, right);

    state.current = outcome;
    state.previous = null;
    state.operator = null;
    state.overwrite = true;
    state.error = outcome === "Error";

    render();
    expressionEl.textContent = `${left} ${OPERATOR_SYMBOLS[op]} ${right} =`;
}

keypadEl.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.digit !== undefined) {
        inputDigit(button.dataset.digit);
        render();
        return;
    }

    if (button.dataset.operator !== undefined) {
        chooseOperator(button.dataset.operator);
        render();
        return;
    }

    switch (button.dataset.action) {
        case "clear":
            resetAll();
            render();
            break;
        case "decimal":
            inputDecimal();
            render();
            break;
        case "toggle-sign":
            toggleSign();
            render();
            break;
        case "percent":
            applyPercent();
            render();
            break;
        case "backspace":
            backspace();
            render();
            break;
        case "equals":
            evaluate();
            break;
    }
});

document.addEventListener("keydown", (event) => {
    const { key } = event;

    if (/^\d$/.test(key)) {
        inputDigit(key);
        render();
    } else if (key === ".") {
        inputDecimal();
        render();
    } else if (["+", "-", "*", "/"].includes(key)) {
        if (key === "/") event.preventDefault();
        chooseOperator(key);
        render();
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        evaluate();
    } else if (key === "Backspace") {
        backspace();
        render();
    } else if (key === "Escape") {
        resetAll();
        render();
    } else if (key === "%") {
        applyPercent();
        render();
    }
});

render();
