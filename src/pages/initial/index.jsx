import './style.css'
import Carousel from "../../components/Carousel.jsx";
import Popular from "../../components/Popular.jsx";
import Novidades from '../../components/Novidades.jsx';
import { useEffect } from 'react';

function Initial() {

  useEffect (() =>{
    document.title = "Vitrine do Mar - Início";}, []);
  return (
    <>
      <Carousel/>
      <Popular/>
      <Novidades/>
    </>
  )
}

export default Initial
