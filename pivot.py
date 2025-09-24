def calculate_pivot_support_resistance(high, low, close):
    # Pivot Point
    pivot = (high + low + close) / 3

    # Support and Resistance levels
    r1 = (2 * pivot) - low
    s1 = (2 * pivot) - high
    r2 = pivot + (high - low)
    s2 = pivot - (high - low)

    return {
        'Pivot Point': round(pivot, 2),
        'Resistance 1': round(r1, 2),
        'Support 1': round(s1, 2),
        'Resistance 2': round(r2, 2),
        'Support 2': round(s2, 2)
    }

# Input from user
try:
    high = float(input("Enter High Price: "))
    low = float(input("Enter Low Price: "))
    close = float(input("Enter Close Price: "))

    levels = calculate_pivot_support_resistance(high, low, close)
    print("\nCalculated Levels:")
    for level, value in levels.items():
        print(f"{level}: {value}")

except ValueError:
    print("Please enter valid numeric values for High, Low, and Close.")
