const http = require('http');

let tasks = [];
let idCounter = 1;

function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => resolve(JSON.parse(body)));
    });
}

const server = http.createServer(async (req, res) => {

    const urlParts = req.url.split('/');
    const method = req.method;

    // GET all tasks
    if (method === 'GET' && req.url === '/tasks') {
        res.writeHead(200, {'Content-Type': 'application/json'});
        return res.end(JSON.stringify(tasks));
    }

    // POST create task
    if (method === 'POST' && req.url === '/tasks') {
        const body = await parseBody(req);

        const newTask = {
            id: idCounter++,
            title: body.title,
            completed: false
        };

        tasks.push(newTask);

        res.writeHead(201, {'Content-Type': 'application/json'});
        return res.end(JSON.stringify(newTask));
    }

    // PUT update task
    if (method === 'PUT' && urlParts[1] === 'tasks') {
        const id = parseInt(urlParts[2]);
        const task = tasks.find(t => t.id === id);

        if (!task) {
            res.writeHead(404);
            return res.end("Task not found");
        }

        const body = await parseBody(req);

        if (body.title) task.title = body.title;
        if (body.completed !== undefined) task.completed = body.completed;

        res.writeHead(200, {'Content-Type': 'application/json'});
        return res.end(JSON.stringify(task));
    }

    // DELETE task
    if (method === 'DELETE' && urlParts[1] === 'tasks') {
        const id = parseInt(urlParts[2]);
        tasks = tasks.filter(t => t.id !== id);

        res.writeHead(204);
        return res.end();
    }

    res.writeHead(404);
    res.end("Route not found");
});

server.listen(3000);
