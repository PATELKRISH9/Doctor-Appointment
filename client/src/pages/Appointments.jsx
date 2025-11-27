import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Empty from "../components/Empty";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import fetchData from "../helper/apiCall";
import { setLoading } from "../redux/reducers/rootSlice";
import Loading from "../components/Loading";
import { toast } from "react-hot-toast";
import jwt_decode from "jwt-decode";
import axios from "axios";
import "../styles/user.css";

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const PerPage = 5;
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.root);
  const { userId, role } = jwt_decode(localStorage.getItem("token"));

  const getAllAppoint = async () => {
    try {
      dispatch(setLoading(true));
      const temp = await fetchData(
        `/appointment/getallappointments?search=${userId}`
      );
      setAppointments(temp);
      dispatch(setLoading(false));
    } catch (error) {
      console.error("Error fetching appointments:", error);
      toast.error("Failed to fetch appointments. Please try again.");
    }
  };

  useEffect(() => {
    getAllAppoint();
  }, []);

  const totalPages = Math.ceil(appointments.length / PerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const renderPagination = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(
        <button key={i} onClick={() => handlePageChange(i)}>
          {i}
        </button>
      );
    }
    return pages;
  };

  const paginatedAppointments = appointments.slice(
    (currentPage - 1) * PerPage,
    currentPage * PerPage
  );

  const completeAppointment = async (appointment) => {
    try {
      await axios.put(
        "/appointment/completed",
        {
          appointid: appointment._id,
          doctorId: appointment.doctorId._id,
          doctorname: `${appointment.userId.firstname} ${appointment.userId.lastname}`,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      toast.success("Appointment completed successfully.");
      getAllAppoint();
    } catch (error) {
      console.error("Error completing appointment:", error);
      toast.error("Failed to complete appointment. Please try again.");
    }
  };

  const isDoctor = role === "Doctor";

  return (
    <>
      <Navbar />
      {loading ? (
        <Loading />
      ) : (
        <section className="container notif-section">
          <h2 className="page-heading">Your Appointments</h2>

          {appointments.length > 0 ? (
            <div className="appointments">
              <table>
                <thead>
                  <tr>
                    <th>S.No</th>
                    {isDoctor ? (
                      <>
                        <th>Patient Name</th>
                        <th>P Age</th>
                        <th>P Gender</th>
                        <th>P Mobile No.</th>
                        <th>P bloodGroup</th>
                        <th>P Family Diseases</th>
                      </>
                    ) : (
                      <th>Doctor</th>
                    )}
                    <th>Appointment Date</th>
                    <th>Status</th>
                    {isDoctor && <th>Report</th>}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedAppointments.map((appointment, index) => (
                    <tr key={appointment._id}>
                      <td>{(currentPage - 1) * PerPage + index + 1}</td>
                      {isDoctor ? (
                        <>
                          <td>{appointment.userId ? `${appointment.userId.firstname} ${appointment.userId.lastname}` : 'N/A'}</td>
                          <td>{appointment.age}</td> 
                          <td>{appointment.gender}</td>
                          <td>{appointment.number}</td>
                          <td>{appointment.bloodGroup}</td>
                          <td>{appointment.familyDiseases}</td>
                        </>
                      ) : (
                        <td>{appointment.doctorId ? `${appointment.doctorId.firstname} ${appointment.doctorId.lastname}` : 'N/A'}</td>
                      )}
                      <td>{appointment.date}</td>
                      <td>{appointment.status}</td>
                      {isDoctor && (
                        <td>
                          {appointment.report ? (
                            <div>
                              <button
                                className="btn user-btn"
                                onClick={() => {
                                  console.log("Opening report URL:", appointment.report);
                                  fetch(`http://localhost:5015${appointment.report}`)
                                    .then(response => response.blob())
                                    .then(blob => {
                                      const url = window.URL.createObjectURL(blob);
                                      window.open(url, '_blank');
                                      // Clean up the blob URL after a delay
                                      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
                                    })
                                    .catch(error => {
                                      console.error('View error:', error);
                                      toast.error('Failed to open report');
                                    });
                                }}
                                style={{ marginRight: '5px', fontSize: '12px', padding: '5px 8px' }}
                              >
                                View
                              </button>
                              <button
                                className="btn user-btn"
                                onClick={() => {
                                  console.log("Downloading report URL:", appointment.report);
                                  fetch(`http://localhost:5015${appointment.report}`)
                                    .then(response => {
                                      if (!response.ok) {
                                        throw new Error('File not found');
                                      }
                                      return response.blob();
                                    })
                                    .then(blob => {
                                      const url = window.URL.createObjectURL(blob);
                                      const link = document.createElement('a');
                                      link.href = url;
                                      link.download = `report_${appointment.userId?.firstname || 'unknown'}_${appointment.userId?.lastname || 'unknown'}.pdf`;
                                      document.body.appendChild(link);
                                      link.click();
                                      document.body.removeChild(link);
                                      window.URL.revokeObjectURL(url);
                                    })
                                    .catch(error => {
                                      console.error('Download error:', error);
                                      toast.error('Failed to download report. Please try again.');
                                    });
                                }}
                                style={{ fontSize: '12px', padding: '5px 8px' }}
                              >
                                Download
                              </button>
                            </div>
                          ) : (
                            <span style={{ color: '#666', fontSize: '12px' }}>No report</span>
                          )}
                        </td>
                      )}
                      <td>
                        <button
                          className="btn user-btn complete-btn"
                          onClick={() => completeAppointment(appointment)}
                          disabled={appointment.status === "Completed"}
                        >
                          Complete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="pagination">{renderPagination()}</div>
            </div>
          ) : (
            <Empty message="No appointments found." />
          )}
        </section>
      )}
      <Footer />
    </>
  );
};

export default Appointments;
