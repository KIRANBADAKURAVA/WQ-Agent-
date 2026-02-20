import os


def get_credentials():
    """Get credentials from environment variables or use defaults"""
    email = os.environ.get('WQ_EMAIL', "bk22mmb0a55@student.nitw.ac.in")
    password = os.environ.get('WQ_PASSWORD', "Worldquant@password")
    
    return (email, password)
