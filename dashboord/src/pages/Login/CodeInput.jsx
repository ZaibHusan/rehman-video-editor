import { useEffect, useRef, useState } from 'react';

export default function CodeInput({ length, onChange, onInvalidPaste, invalid, verified, disabled }) {
    const input = useRef(null);
    const [value, setValue] = useState('');
    const [caret, setCaret] = useState(0);

    function update(raw) {
        if (disabled) return;
        const digits = raw.replace(/\s/g, '');
        // Reject an old six-digit paste as a whole instead of spending an attempt.
        if (digits.length > length) return onInvalidPaste();
        if (/\D/.test(digits)) return;
        setValue(digits);
        setCaret(digits.length);
        onChange(digits);
    }

    function selectDigit(event) {
        if (!event.detail) return;
        const field = event.currentTarget;
        if (value.length === length) {
            field.select();
            return;
        }
        const { left, width } = field.getBoundingClientRect();
        const index = Math.min(value.length, Math.floor(length * (event.clientX - left) / width));
        field.setSelectionRange(index, index + 1);
        setCaret(index);
    }

    useEffect(() => {
        if (disabled) return;
        input.current.focus();
        if (value.length === length) input.current.select();
    }, [disabled, length, value]);

    return (
        <div className="code-entry" data-invalid={invalid} data-verified={verified}>
            <input
                ref={input}
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                aria-label={`${length}-digit verification code`}
                aria-invalid={invalid}
                disabled={disabled}
                value={value}
                onClick={selectDigit}
                onPaste={event => {
                    event.preventDefault();
                    const pasted = event.clipboardData.getData('text').replace(/\s/g, '');
                    if (/\D/.test(pasted)) return onInvalidPaste();
                    const { selectionStart, selectionEnd } = event.currentTarget;
                    const combined = value.slice(0, selectionStart) + pasted + value.slice(selectionEnd);
                    update(pasted.length >= length ? pasted : combined);
                }}
                onSelect={event => setCaret(event.target.selectionStart)}
                onChange={event => update(event.target.value)}
            />
            {Array.from({ length }, (_, i) => (
                <span key={i} aria-hidden="true" data-current={i === Math.min(caret, length - 1)}
                    style={{ '--digit': i }}>
                    {value[i]}
                </span>
            ))}
        </div>
    );
}
