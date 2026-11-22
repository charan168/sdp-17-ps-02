import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const Home = () => {
	const { currentUser } = useSelector((state) => state.auth);
	const navigate = useNavigate();

	useEffect(() => {
		if (currentUser?.token) {
			navigate('/taskmanager', { replace: true });
		}
	}, [currentUser, navigate]);

	if (currentUser?.token) {
		return null;
	}

	return (
		<div className='home'>
			<div className='home__inner'>
				<span className='home__badge'>Simple, fast task tracking</span>
				<h1>Organize it all with Task Manager</h1>
				<p>
					Plan, track, and ship work on a Kanban board — built for teams that
					want to move fast.
				</p>
				<div className='home__cta'>
					<Link to='/signin' className='btn btn--light'>
						Get started
					</Link>
					<Link to='/signup' className='btn btn--outline-light'>
						Create an account
					</Link>
				</div>
			</div>
		</div>
	);
};

export default Home;