STEP 1: Start

STEP 2: Read the value of n

STEP 3: If (n % 2 == 0)
    PRINT EVEN
    ELSE 
        PRINT ODD
STEP 4: End



ALGORITHM EVEN or ODD num
VAR
    n: INTEGER

BEGIN
    Write("Enter an integer: ")
    Read(n)

    IF (n mod 2 = 0) THEN
        Write("EVEN")
    ELSE
        PRINT("ODD")
    END_IF
END
