import React, {useEffect, useState} from 'react';
import axios from 'axios';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

const API = process.env.REACT_APP_API || 'http://localhost:8080/api';

axios.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if(token) cfg.headers['Authorization'] = 'Bearer ' + token;
  return cfg;
});

function Login({onLogin}){
  const [email,setEmail]=useState('asha@example.com');
  const [password,setPassword]=useState('password1');
  function submit(e){
    e.preventDefault();
    axios.post(`${API}/auth/login`,{email,password}).then(res=>{ localStorage.setItem('token', res.data.token); localStorage.setItem('name', res.data.name); onLogin(); }).catch(()=>alert('invalid'));
  }
  return (<div className="login"><h2>Login</h2><form onSubmit={submit}><input value={email} onChange={e=>setEmail(e.target.value)} /><input value={password} onChange={e=>setPassword(e.target.value)} type="password" /><button>Login</button></form></div>);
}

function App(){
  const [boards, setBoards] = useState([]);
  const [selectedBoard, setSelectedBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({title:'', description:'', assigneeId:'', boardId:''});
  const [editing, setEditing] = useState(null);
  const [comments, setComments] = useState([]);
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'));

  useEffect(()=>{ if(loggedIn){ fetchBoards(); fetchUsers(); } },[loggedIn]);

  function fetchBoards(){ axios.get(`${API}/boards`).then(r=>{ setBoards(r.data); if(r.data.length) setSelectedBoard(r.data[0]); }).catch(e=>console.error(e)); }
  function fetchUsers(){ axios.get(`${API}/users`).then(r=>setUsers(r.data)).catch(e=>console.error(e)); }
  function fetchTasks(boardId){ axios.get(`${API}/tasks/board/${boardId}`).then(r=>setTasks(r.data)).catch(e=>console.error(e)); }

  useEffect(()=>{ if(selectedBoard) fetchTasks(selectedBoard.id); }, [selectedBoard]);

  function submit(e){
    e.preventDefault();
    axios.post(`${API}/tasks`, {
      title: form.title,
      description: form.description,
      board: { id: parseInt(form.boardId || selectedBoard?.id) },
      assignee: form.assigneeId ? { id: parseInt(form.assigneeId) } : null,
      done: false
    }).then(_=>{ setForm({title:'', description:'', assigneeId:'', boardId:''}); fetchTasks(selectedBoard.id); });
  }

  function startEdit(t){ setEditing(t); }
  function saveEdit(){
    axios.put(`${API}/tasks/${editing.id}`, editing).then(_=>{ setEditing(null); fetchTasks(selectedBoard.id); });
  }
  function toggle(id){ axios.put(`${API}/tasks/${id}/toggle`).then(_=>fetchTasks(selectedBoard.id)); }
  function remove(id){ axios.delete(`${API}/tasks/${id}`).then(_=>fetchTasks(selectedBoard.id)); }

  function fetchComments(taskId){
    const t = tasks.find(x=>x.id===taskId);
    setComments(t?.comments || []);
  }
  function addComment(taskId, text){
    const userId = parseInt(localStorage.getItem('userId') || '1');
    axios.post(`${API}/comments`, { text, author: { id: userId }, task: { id: taskId } }).then(_=> fetchTasks(selectedBoard.id));
  }

  // react-beautiful-dnd handlers
  function onDragEnd(result){
    const { destination, source, draggableId } = result;
    if(!destination) return;
    if(destination.droppableId === source.droppableId && destination.index === source.index) return;

    const taskId = parseInt(draggableId);
    // change board if moved to different column
    const destBoardId = parseInt(destination.droppableId);
    const task = tasks.find(t => t.id === taskId);
    if(task && task.board && task.board.id !== destBoardId){
      axios.put(`${API}/tasks/${taskId}`, { ...task, board: { id: destBoardId } }).then(_=> fetchTasks(selectedBoard.id));
    }
  }

  if(!loggedIn) return <Login onLogin={()=>setLoggedIn(true)} />;

  return (
    <div className="app">
      <header className="header">
        <h1>TaskMaster Pro</h1>
        <p>Team task management — demo project</p>
        <div className="user">Hi, {localStorage.getItem('name') || 'User'} <button onClick={()=>{ localStorage.clear(); setLoggedIn(false); }}>Logout</button></div>
      </header>

      <main className="main">
        <aside className="sidebar">
          <h3>Boards</h3>
          <ul>
            {boards.map(b=>(
              <li key={b.id} className={selectedBoard?.id===b.id ? 'active': ''} onClick={()=>setSelectedBoard(b)}>{b.name}</li>
            ))}
          </ul>

          <h4>Users</h4>
          <ul>
            {users.map(u=>(
              <li key={u.id}>{u.name}</li>
            ))}
          </ul>
        </aside>

        <section className="content">
          <h2>{selectedBoard ? selectedBoard.name : 'Select a board'}</h2>

          <DragDropContext onDragEnd={onDragEnd}>
            <div className="kanban">
              {boards.map(b=>(
                <Droppable droppableId={String(b.id)} key={b.id}>
                  {(provided) => (
                    <div className="column" ref={provided.innerRef} {...provided.droppableProps}>
                      <h3>{b.name}</h3>
                      <div className="column-body">
                        {tasks.filter(t=>t.board && t.board.id===b.id).map((t, index)=>(
                          <Draggable draggableId={String(t.id)} index={index} key={t.id}>
                            {(providedDr) => (
                              <div className="card" ref={providedDr.innerRef} {...providedDr.draggableProps} {...providedDr.dragHandleProps}>
                                <div className="card-header">
                                  <strong>{t.title}</strong>
                                  <div>
                                    <button onClick={()=>toggle(t.id)}>{t.done ? 'Undo' : 'Done'}</button>
                                    <button onClick={()=>remove(t.id)}>Delete</button>
                                  </div>
                                </div>
                                <div className="card-body">
                                  <p>{t.description}</p>
                                  <small>Assignee: {t.assignee ? t.assignee.name : 'Unassigned'}</small>
                                  <div className="card-actions">
                                    <button onClick={()=>startEdit(t)}>Edit</button>
                                    <button onClick={()=>fetchComments(t.id)}>Comments</button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    </div>
                  )}
                </Droppable>
              ))}
            </div>
          </DragDropContext>

          <div className="new-task">
            <h3>Create Task</h3>
            <form onSubmit={submit}>
              <input placeholder="Title" value={form.title} onChange={e=>setForm({...form, title:e.target.value})} required />
              <textarea placeholder="Description" value={form.description} onChange={e=>setForm({...form, description:e.target.value})}></textarea>
              <select value={form.assigneeId} onChange={e=>setForm({...form, assigneeId:e.target.value})}>
                <option value="">Assign to (optional)</option>
                {users.map(u=> <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
              <select value={form.boardId} onChange={e=>setForm({...form, boardId:e.target.value})}>
                <option value="">Board (defaults to selected)</option>
                {boards.map(b=> <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <button type="submit">Add Task</button>
            </form>
          </div>

          {editing && (
            <div className="modal">
              <div className="modal-content">
                <h3>Edit Task</h3>
                <input value={editing.title} onChange={e=>setEditing({...editing, title:e.target.value})} />
                <textarea value={editing.description} onChange={e=>setEditing({...editing, description:e.target.value})}></textarea>
                <select value={editing.assignee?.id || ''} onChange={e=>setEditing({...editing, assignee: { id: parseInt(e.target.value) }})}>
                  <option value="">Unassign</option>
                  {users.map(u=> <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
                <div>
                  <button onClick={saveEdit}>Save</button>
                  <button onClick={()=>setEditing(null)}>Cancel</button>
                </div>
              </div>
            </div>
          )}

          {comments && comments.length>0 && (
            <div className="comments">
              <h4>Comments</h4>
              {comments.map(c=>(
                <div key={c.id} className="comment"><strong>{c.author?.name}</strong>: {c.text}</div>
              ))}
              <AddComment onAdd={(taskId,text)=>addComment(taskId,text)} taskId={comments[0]?.task?.id || null} />
            </div>
          )}

        </section>
      </main>

      <footer className="footer">Made with ❤️ — TaskMaster Pro demo</footer>
    </div>
  );
}

function AddComment({onAdd, taskId}){
  const [text,setText]=useState('');
  if(!taskId) return null;
  return (<div className="add-comment"><input value={text} onChange={e=>setText(e.target.value)} placeholder="Write a comment" /><button onClick={()=>{ onAdd(taskId, text); setText(''); }}>Add</button></div>);
}

export default App;
