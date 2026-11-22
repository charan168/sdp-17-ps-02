import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { FaJira } from 'react-icons/fa';
import { FiPlus } from 'react-icons/fi';
import { logout } from '../../redux/authSlice';

const Header = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const { currentUser } = useSelector((state) => state.auth);

	const handleLogout = (e) => {
		e.preventDefault();
		dispatch(logout());
		navigate('/signin');
	};

	const initials = (currentUser?.username || '?').slice(0, 2).toUpperCase();

	return (
		<header className='topnav'>
			<div className='topnav__left'>
				<Link to='/' className='topnav__brand'>
					<FaJira />
					Task Manager
				</Link>
				{currentUser?.token && (
					<nav className='topnav__nav'>
						<Link to='/taskmanager' className='topnav__link'>
							Board
						</Link>
						<Link to='/dashboard' className='topnav__link'>
							Dashboard
						</Link>
					</nav>
				)}
			</div>
			<div className='topnav__right'>
				{currentUser?.token ? (
					<>
						<Link to='/taskmanager' className='btn btn--nav'>
							<FiPlus />
							Create
						</Link>
						<span className='avatar' title={currentUser.username}>
							{initials}
						</span>
						<button className='btn btn--nav' onClick={handleLogout}>
							Sign out
						</button>
					</>
				) : (
					<>
						<Link to='/signin' className='btn btn--nav'>
							Sign in
						</Link>
						<Link to='/signup' className='btn btn--nav'>
							Sign up
						</Link>
					</>
				)}
			</div>
		</header>
	);
};

export default Header;