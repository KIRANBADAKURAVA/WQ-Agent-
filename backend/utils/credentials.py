import os


def get_credentials():
    """Get credentials from environment variables or use defaults"""
    email = os.environ.get('WQ_EMAIL')
    password = os.environ.get('WQ_PASSWORD')
    
    # Use environment variables if set, otherwise use defaults
    if not email:
        email = "bk22mmb0a55@student.nitw.ac.in"
    if not password:
        password = "Worldquant@password"
    
    return (email, password)
