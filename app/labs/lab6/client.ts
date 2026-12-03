import axios from "axios";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const TODOS_API = `${HTTP_SERVER}/lab6/todos`;
const USERS_API = `${HTTP_SERVER}/api/users`;

export type Todo = {
  _id: string;
  title: string;
  description?: string;
  completed: boolean;
};

export type Lab6User = {
  _id: string;
  username?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  section?: string;
  loginId?: string;
  role?: string;
};

export const fetchLab6Status = async () => {
  const response = await axios.get(`${HTTP_SERVER}/lab6/status`);
  return response.data;
};

export const fetchTodos = async (completed?: boolean): Promise<Todo[]> => {
  const url = completed === undefined ? TODOS_API : `${TODOS_API}?completed=${completed}`;
  const response = await axios.get(url);
  return response.data;
};
export const fetchTodoById = async (todoId: string): Promise<Todo> => {
  const response = await axios.get(`${TODOS_API}/${todoId}`);
  return response.data;
};
export const createTodo = async (todo: Partial<Todo>): Promise<Todo> => {
  const response = await axios.post(TODOS_API, todo);
  return response.data;
};
export const updateTodo = async (todoId: string, todo: Partial<Todo>): Promise<Todo> => {
  const response = await axios.put(`${TODOS_API}/${todoId}`, todo);
  return response.data;
};
export const deleteTodo = async (todoId: string) => {
  const response = await axios.delete(`${TODOS_API}/${todoId}`);
  return response.data;
};

export const findAllUsers = async (): Promise<Lab6User[]> => {
  const response = await axios.get(USERS_API);
  return response.data;
};
export const findUsersByRole = async (role: string): Promise<Lab6User[]> => {
  const response = await axios.get(`${USERS_API}?role=${role}`);
  return response.data;
};
export const findUsersByPartialName = async (name: string): Promise<Lab6User[]> => {
  const response = await axios.get(`${USERS_API}?name=${encodeURIComponent(name)}`);
  return response.data;
};
export const findUserById = async (userId: string): Promise<Lab6User> => {
  const response = await axios.get(`${USERS_API}/${userId}`);
  return response.data;
};
export const createUser = async (user: Omit<Lab6User, "_id">): Promise<Lab6User> => {
  const response = await axios.post(USERS_API, user);
  return response.data;
};
export const updateUser = async (user: Lab6User) => {
  const response = await axios.put(`${USERS_API}/${user._id}`, user);
  return response.data;
};
export const deleteUser = async (userId: string) => {
  const response = await axios.delete(`${USERS_API}/${userId}`);
  return response.data;
};
