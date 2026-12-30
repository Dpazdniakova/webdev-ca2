const BASE_URL = 'http://localhost:8080';

//React query's mutation onSucess treats any response (even 400 or a 500) as a successful request.
const checkStatus = async (response) => {
    if (response.ok) return;

    let message = `${response.status} ${response.statusText}`;
    try {
        const body = await response.json();
        if (body.msg) message = body.msg;
    } catch {
        //the API did not send JSON, keep the status line as the message
    }
    throw new Error(message);
};

export const getBooks = async (status) => {
    const query = status ? `?status=${status}` : '';
    const response = await fetch(
        `${BASE_URL}/api/books${query}`, {
            headers: {
                'Authorization': window.localStorage.getItem('token')
            }
        }
    )
    await checkStatus(response);
    return response.json();
};

export const getBook = async (id) => {
    const response = await fetch(
        `${BASE_URL}/api/books/${id}`, {
            headers: {
                'Authorization': window.localStorage.getItem('token')
            }
        }
    )
    await checkStatus(response);
    return response.json();
};

export const addBook = async (data) => {
    const res = await fetch(
        `${BASE_URL}/api/books`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': window.localStorage.getItem('token')
            },
            body: JSON.stringify(data)
        }
    )
    await checkStatus(res);
    return res.json();
};

export const deleteBook = async (id) => {
    const res = await fetch(
        `${BASE_URL}/api/books/${id}`,
        {
            method: 'DELETE',
            headers: {
                'Authorization': window.localStorage.getItem('token')
            }
        }
    )
    await checkStatus(res);
};

export const updateBook = async (data) => {
    const res = await fetch(
        `${BASE_URL}/api/books/${data._id}`,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': window.localStorage.getItem('token')
            },
            body: JSON.stringify(data)
        }
    )
    await checkStatus(res);
    return res.json();
};

//The favourites list. 
export const getFavourites = async () => {
    const res = await fetch(
        `${BASE_URL}/api/books/list`, {
            headers: {
                'Authorization': window.localStorage.getItem('token')
            }
        }
    )
    await checkStatus(res);
    return res.json();
};

export const addFavourite = async (bookId) => {
    const res = await fetch(
        `${BASE_URL}/api/books/list`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': window.localStorage.getItem('token')
            },
            //the id goes in the body
            body: JSON.stringify({ bookId: bookId })
        }
    )
    await checkStatus(res);
    return res.json();
};

export const removeFavourite = async (bookId) => {
    const res = await fetch(
        `${BASE_URL}/api/books/list/${bookId}`,
        {
            method: 'DELETE',
            headers: {
                'Authorization': window.localStorage.getItem('token')
            }
        }
    )
    await checkStatus(res);
    return res.json();
};

export const login = async (username, password) => {
    const response = await fetch(`${BASE_URL}/api/users`, {
        headers: {
            'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ username: username, password: password })
    });
    return response.json();
};

export const signup = async (username, password) => {
    const response = await fetch(`${BASE_URL}/api/users?action=register`, {
        headers: {
            'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ username: username, password: password })
    });
    return response.json();
};
