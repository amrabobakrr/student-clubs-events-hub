def make_invoice(student, kind):
    total = 0
    for code in student.courses:
        hours = student.courses[code]
        if kind == "regular":
            total = total + hours * 1200
        elif kind == "scholarship":
            total = total + hours * 1200 * 0.5
        elif kind == "international":
            total = total + hours * 2000
    if kind == "international":
        total = total + 5000
    text = "Invoice for " + student.student_id + ": " + str(int(total)) + " EGP"
    invoice_file = open("invoice_" + student.student_id + ".txt", "w")
    invoice_file.write(text)
    invoice_file.close()
    print(text)
    return total
