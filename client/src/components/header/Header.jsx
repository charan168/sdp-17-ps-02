import { initials } from '../../board';
import { useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiMoon, FiSun, FiPlus, FiMenu, FiLogOut, FiSearch } from 'react-icons/fi';
import { logout } from '../../redux/authSlice';

export default function Header() {
	const user = useSelector((s) => s.auth.currentUser);
	const dispatch = useDispatch(),
		navigate = useNavigate(),
		palette = useRef();
	const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark');
	const [query, setQuery] = useState('');
	const toggle = () => {
		const mode = dark ? 'light' : 'dark';
		document.documentElement.dataset.theme = mode;
		localStorage.setItem('theme', mode);
		setDark(!dark);
	};
	const open = () => {
		setQuery('');
		palette.current.showModal();
	};
	useEffect(() => {
		const key = (e) => {
			if (user && (e.metaKey || e.ctrlKey) && e.key === 'k') {
				e.preventDefault();
				open();
			}
		};
		window.addEventListener('keydown', key);
		return () => window.removeEventListener('keydown', key);
	}, [user]);
	const commands = [
		['Open board', '/taskmanager'],
		['View analytics', '/dashboard'],
		['Create task', '/taskmanager?create=backlog'],
		['Open calendar', '/calendar'],
		['Open timeline', '/timeline'],
		['Toggle theme', null],
	].filter(([name]) => name.toLowerCase().includes(query.toLowerCase()));
	return (
		<header className="topnav">
			{user && (
				<button title="Toggle sidebar" onClick={() => document.body.classList.toggle('collapsed')}>
					<FiMenu />
				</button>
			)}
			<Link className="brand" to="/">
				<img src="/pilot.svg" alt="" />
				FlowPilot
			</Link>
			{user && (
				<nav>
					<NavLink to="/taskmanager">Board</NavLink>
					<NavLink to="/dashboard">Analytics</NavLink>
				</nav>
			)}
			<div className="spacer" />
			{user && (
				<button title="Command menu" onClick={open}>
					<FiSearch />
					<kbd>⌘ K</kbd>
				</button>
			)}
			<button title={dark ? 'Light mode' : 'Dark mode'} onClick={toggle}>
				{dark ? <FiSun /> : <FiMoon />}
			</button>
			{user ? (
				<>
					<Link className="new" to="/taskmanager?create=backlog">
						<FiPlus /> Create
					</Link>
					<span className="avatar" title={user.username}>
						{initials(user.username)}
					</span>
					<button
						title="Sign out"
						onClick={() => {
							dispatch(logout());
							navigate('/signin');
						}}
					>
						<FiLogOut />
					</button>
				</>
			) : (
				<div className="auth-tabs">
					<NavLink to="/signin">Sign in</NavLink>
					<NavLink to="/signup">Sign up</NavLink>
				</div>
			)}
			<dialog ref={palette} aria-label="Command menu">
				<div className="stack">
					<input
						placeholder="Find a command…"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === 'Enter') palette.current.querySelector('button')?.click();
						}}
					/>
					{commands.map(([label, url]) => (
						<button
							key={label}
							onClick={() => {
								palette.current.close();
								if (url) navigate(url);
								else toggle();
							}}
						>
							{label}
						</button>
					))}
					{!commands.length && 'No commands found'}
				</div>
			</dialog>
		</header>
	);
}
