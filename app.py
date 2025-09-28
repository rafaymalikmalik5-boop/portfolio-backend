# from flask import Flask, request, jsonify
# from flask_cors import CORS
# from flask_mail import Mail, Message

# app = Flask(__name__)
# CORS(app, resources={r"/*": {"origins": "http://127.0.0.1:3000"}})


# # Mail configuration
# app.config['MAIL_SERVER'] = 'smtp.gmail.com'
# app.config['MAIL_PORT'] = 587
# app.config['MAIL_USE_TLS'] = True
# app.config['MAIL_USERNAME'] = 'rafaymalikmalik5@gmail.com'  # apna Gmail
# app.config['MAIL_PASSWORD'] = 'avib yttm cjrn nhkc'         # Gmail App Password
# app.config['MAIL_DEFAULT_SENDER'] = 'rafaymalikmalik5@gmail.com'

# mail = Mail(app)

# @app.route('/contact', methods=['POST'])
# def contact():
#     data = request.get_json()
#     print("Received data:", data)  # Debug

#     name = data.get('name', '').strip()
#     email = data.get('email', '').strip()
#     subject = data.get('subject', 'No Subject').strip()
#     message = data.get('message', '').strip()

#     if not name or not email or not message:
#         return jsonify({"success": False, "message": "Name, email, and message are required."}), 400

#     full_message = f"Name: {name}\nEmail: {email}\nSubject: {subject}\n\nMessage:\n{message}"

#     try:
#         msg = Message(
#             subject=f"Portfolio Contact: {subject} (from {name})",
#             recipients=['rafaymalikmalik5@gmail.com'],  # jaha email receive karna hai
#             body=full_message
#         )
#         mail.send(msg)
#         return jsonify({"success": True, "message": "Message sent successfully!"})
#     except Exception as e:
#         return jsonify({"success": False, "message": f"Error: {str(e)}"})

# if __name__ == '__main__':
#     app.run(debug=True)







from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_mail import Mail, Message
import os

app = Flask(__name__)
# CORS(app)  # Enable CORS
from flask_cors import CORS
CORS(app, resources={r"/*": {"origins": "*"}})

# Mail configuration
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'rafaymalikmalik5@gmail.com'  # apna Gmail
app.config['MAIL_PASSWORD'] = 'avib yttm cjrn nhkc'         # Gmail app password
app.config['MAIL_DEFAULT_SENDER'] = 'rafaymalikmalik5@gmail.com'

mail = Mail(app)

@app.route('/contact', methods=['POST'])
def contact():
    data = request.get_json()
    print("Received data:", data)  # debug

    name = data.get('name', '').strip()
    email = data.get('email', '').strip()
    subject = data.get('subject', 'No Subject').strip()
    message = data.get('message', '').strip()

    if not name or not email or not message:
        return jsonify({"success": False, "message": "Name, email, and message are required."}), 400

    full_message = f"Name: {name}\nEmail: {email}\nSubject: {subject}\n\nMessage:\n{message}"

    try:
        msg = Message(
            subject=f"Portfolio Contact: {subject} (from {name})",
            recipients=['rafaymalikmalik5@gmail.com'],  # email receive karna
            body=full_message
        )
        mail.send(msg)
        return jsonify({"success": True, "message": "Message sent successfully!"})
    except Exception as e:
        return jsonify({"success": False, "message": f"Error: {str(e)}"})

if __name__ == '__main__':
    app.run(debug=True)
